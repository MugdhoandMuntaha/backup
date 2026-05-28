-- ============================================
-- Student Attendance System - Supabase SQL Setup
-- Run this in Supabase SQL Editor
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. PROFILES (extends auth.users)
-- ============================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'STUDENT' CHECK (role IN ('SUPER_ADMIN', 'ADMIN', 'TEACHER', 'STUDENT')),
  student_id TEXT UNIQUE,
  department_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 2. INSTITUTIONS
-- ============================================
CREATE TABLE IF NOT EXISTS institutions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 3. DEPARTMENTS
-- ============================================
CREATE TABLE IF NOT EXISTS departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(name, institution_id)
);

-- ============================================
-- 4. LEVELS
-- ============================================
CREATE TABLE IF NOT EXISTS levels (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(name, department_id)
);

-- ============================================
-- 5. TERMS
-- ============================================
CREATE TABLE IF NOT EXISTS terms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  level_id UUID NOT NULL REFERENCES levels(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(name, level_id)
);

-- ============================================
-- 6. COURSES
-- ============================================
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  term_id UUID NOT NULL REFERENCES terms(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(code, term_id)
);

-- ============================================
-- 7. SECTIONS
-- ============================================
CREATE TABLE IF NOT EXISTS sections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  term_id UUID NOT NULL REFERENCES terms(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(name, term_id)
);

-- Add FK for profiles.department_id after departments is created
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_profiles_department'
  ) THEN
    ALTER TABLE profiles ADD CONSTRAINT fk_profiles_department
      FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL;
  END IF;
END $$;

-- ============================================
-- 8. STUDENT_SECTIONS
-- ============================================
CREATE TABLE IF NOT EXISTS student_sections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  UNIQUE(user_id, section_id)
);

-- ============================================
-- 9. TEACHER_ASSIGNMENTS
-- ============================================
CREATE TABLE IF NOT EXISTS teacher_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  UNIQUE(user_id, section_id, course_id)
);

-- ============================================
-- 10. ATTENDANCE_SESSIONS
-- ============================================
CREATE TABLE IF NOT EXISTS attendance_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  teacher_assignment_id UUID NOT NULL REFERENCES teacher_assignments(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(teacher_assignment_id, date)
);

-- ============================================
-- 11. ATTENDANCE_RECORDS
-- ============================================
CREATE TABLE IF NOT EXISTS attendance_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES attendance_sessions(id) ON DELETE CASCADE,
  student_section_id UUID NOT NULL REFERENCES student_sections(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'ABSENT' CHECK (status IN ('PRESENT', 'ABSENT', 'LATE')),
  UNIQUE(session_id, student_section_id)
);

-- ============================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE terms ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;

-- ============================================
-- PROFILES: Allow trigger to insert + users to read/update/delete
-- ============================================
-- Users can read all profiles (needed for admin panels, assignment lists, etc.)
CREATE POLICY "Anyone can read profiles" ON profiles FOR SELECT USING (true);
-- Users can update their own profile
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
-- Authenticated users can update any profile (for admin role changes, student_id, etc.)
CREATE POLICY "Authenticated can update profiles" ON profiles FOR UPDATE TO authenticated USING (true);
-- Authenticated users can insert profiles (for admin creating students/teachers)
CREATE POLICY "Authenticated can insert profiles" ON profiles FOR INSERT TO authenticated WITH CHECK (true);
-- Authenticated users can delete profiles
CREATE POLICY "Authenticated can delete profiles" ON profiles FOR DELETE TO authenticated USING (true);

-- ============================================
-- ALL OTHER TABLES: Full CRUD for authenticated users
-- ============================================
CREATE POLICY "Auth read institutions" ON institutions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth insert institutions" ON institutions FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth update institutions" ON institutions FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth delete institutions" ON institutions FOR DELETE TO authenticated USING (true);

CREATE POLICY "Auth read departments" ON departments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth insert departments" ON departments FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth update departments" ON departments FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth delete departments" ON departments FOR DELETE TO authenticated USING (true);

CREATE POLICY "Auth read levels" ON levels FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth insert levels" ON levels FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth update levels" ON levels FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth delete levels" ON levels FOR DELETE TO authenticated USING (true);

CREATE POLICY "Auth read terms" ON terms FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth insert terms" ON terms FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth update terms" ON terms FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth delete terms" ON terms FOR DELETE TO authenticated USING (true);

CREATE POLICY "Auth read courses" ON courses FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth insert courses" ON courses FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth update courses" ON courses FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth delete courses" ON courses FOR DELETE TO authenticated USING (true);

CREATE POLICY "Auth read sections" ON sections FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth insert sections" ON sections FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth update sections" ON sections FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth delete sections" ON sections FOR DELETE TO authenticated USING (true);

CREATE POLICY "Auth read student_sections" ON student_sections FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth insert student_sections" ON student_sections FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth update student_sections" ON student_sections FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth delete student_sections" ON student_sections FOR DELETE TO authenticated USING (true);

CREATE POLICY "Auth read teacher_assignments" ON teacher_assignments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth insert teacher_assignments" ON teacher_assignments FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth update teacher_assignments" ON teacher_assignments FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth delete teacher_assignments" ON teacher_assignments FOR DELETE TO authenticated USING (true);

CREATE POLICY "Auth read attendance_sessions" ON attendance_sessions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth insert attendance_sessions" ON attendance_sessions FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth update attendance_sessions" ON attendance_sessions FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth delete attendance_sessions" ON attendance_sessions FOR DELETE TO authenticated USING (true);

CREATE POLICY "Auth read attendance_records" ON attendance_records FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth insert attendance_records" ON attendance_records FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth update attendance_records" ON attendance_records FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth delete attendance_records" ON attendance_records FOR DELETE TO authenticated USING (true);

-- ============================================
-- TRIGGER: Auto-create profile on user signup
-- Reads name, role, and student_id from metadata
-- passed via supabase.auth.signUp({ options: { data: {...} } })
-- ============================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, name, email, role, student_id)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'STUDENT'),
    NEW.raw_user_meta_data->>'student_id'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- ============================================
-- IMPORTANT: Disable email confirmation for dev
-- Go to Supabase Dashboard -> Authentication -> Providers -> Email
-- and UNCHECK "Confirm email" so users can log in immediately
-- after registration without needing to verify their email.
-- ============================================
