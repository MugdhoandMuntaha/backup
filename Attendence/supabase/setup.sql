-- ============================================
-- ALL-IN-ONE: Reset + Setup (run this single file)
-- Copy this ENTIRE file into Supabase SQL Editor and click RUN
-- ============================================

-- STEP 1: Drop trigger and function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();

-- STEP 2: Drop all RLS policies
DO $$ 
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT policyname, tablename FROM pg_policies WHERE schemaname = 'public' LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I', r.policyname, r.tablename);
  END LOOP;
END $$;

-- STEP 3: Drop all tables
DROP TABLE IF EXISTS attendance_records CASCADE;
DROP TABLE IF EXISTS attendance_sessions CASCADE;
DROP TABLE IF EXISTS teacher_assignments CASCADE;
DROP TABLE IF EXISTS student_sections CASCADE;
DROP TABLE IF EXISTS sections CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS terms CASCADE;
DROP TABLE IF EXISTS levels CASCADE;
DROP TABLE IF EXISTS departments CASCADE;
DROP TABLE IF EXISTS institutions CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- STEP 4: Clean auth users
DELETE FROM auth.users;

-- ============================================
-- STEP 5: Create all tables
-- ============================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'User',
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'STUDENT' CHECK (role IN ('SUPER_ADMIN', 'ADMIN', 'TEACHER', 'STUDENT')),
  student_id TEXT,
  department_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE institutions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(name, institution_id)
);

CREATE TABLE levels (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(name, department_id)
);

CREATE TABLE terms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  level_id UUID NOT NULL REFERENCES levels(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(name, level_id)
);

CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  term_id UUID NOT NULL REFERENCES terms(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(code, term_id)
);

CREATE TABLE sections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  term_id UUID NOT NULL REFERENCES terms(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(name, term_id)
);

-- FK for department_id on profiles
ALTER TABLE profiles ADD CONSTRAINT fk_profiles_department
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL;

CREATE TABLE student_sections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  UNIQUE(user_id, section_id)
);

CREATE TABLE teacher_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  UNIQUE(user_id, section_id, course_id)
);

CREATE TABLE attendance_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  teacher_assignment_id UUID NOT NULL REFERENCES teacher_assignments(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(teacher_assignment_id, date)
);

CREATE TABLE attendance_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES attendance_sessions(id) ON DELETE CASCADE,
  student_section_id UUID NOT NULL REFERENCES student_sections(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'ABSENT' CHECK (status IN ('PRESENT', 'ABSENT', 'LATE')),
  UNIQUE(session_id, student_section_id)
);

-- ============================================
-- STEP 6: Enable RLS + Policies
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

-- Profiles: open read (needed by trigger + app), full CRUD for authenticated
CREATE POLICY "read_profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "insert_profiles" ON profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "update_profiles" ON profiles FOR UPDATE USING (true);
CREATE POLICY "delete_profiles" ON profiles FOR DELETE USING (true);

-- All other tables: full CRUD for authenticated
CREATE POLICY "read_institutions" ON institutions FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_institutions" ON institutions FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_institutions" ON institutions FOR UPDATE TO authenticated USING (true);
CREATE POLICY "delete_institutions" ON institutions FOR DELETE TO authenticated USING (true);

CREATE POLICY "read_departments" ON departments FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_departments" ON departments FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_departments" ON departments FOR UPDATE TO authenticated USING (true);
CREATE POLICY "delete_departments" ON departments FOR DELETE TO authenticated USING (true);

CREATE POLICY "read_levels" ON levels FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_levels" ON levels FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_levels" ON levels FOR UPDATE TO authenticated USING (true);
CREATE POLICY "delete_levels" ON levels FOR DELETE TO authenticated USING (true);

CREATE POLICY "read_terms" ON terms FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_terms" ON terms FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_terms" ON terms FOR UPDATE TO authenticated USING (true);
CREATE POLICY "delete_terms" ON terms FOR DELETE TO authenticated USING (true);

CREATE POLICY "read_courses" ON courses FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_courses" ON courses FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_courses" ON courses FOR UPDATE TO authenticated USING (true);
CREATE POLICY "delete_courses" ON courses FOR DELETE TO authenticated USING (true);

CREATE POLICY "read_sections" ON sections FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_sections" ON sections FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_sections" ON sections FOR UPDATE TO authenticated USING (true);
CREATE POLICY "delete_sections" ON sections FOR DELETE TO authenticated USING (true);

CREATE POLICY "read_student_sections" ON student_sections FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_student_sections" ON student_sections FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_student_sections" ON student_sections FOR UPDATE TO authenticated USING (true);
CREATE POLICY "delete_student_sections" ON student_sections FOR DELETE TO authenticated USING (true);

CREATE POLICY "read_teacher_assignments" ON teacher_assignments FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_teacher_assignments" ON teacher_assignments FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_teacher_assignments" ON teacher_assignments FOR UPDATE TO authenticated USING (true);
CREATE POLICY "delete_teacher_assignments" ON teacher_assignments FOR DELETE TO authenticated USING (true);

CREATE POLICY "read_attendance_sessions" ON attendance_sessions FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_attendance_sessions" ON attendance_sessions FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_attendance_sessions" ON attendance_sessions FOR UPDATE TO authenticated USING (true);
CREATE POLICY "delete_attendance_sessions" ON attendance_sessions FOR DELETE TO authenticated USING (true);

CREATE POLICY "read_attendance_records" ON attendance_records FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_attendance_records" ON attendance_records FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_attendance_records" ON attendance_records FOR UPDATE TO authenticated USING (true);
CREATE POLICY "delete_attendance_records" ON attendance_records FOR DELETE TO authenticated USING (true);

-- ============================================
-- STEP 7: Create trigger for auto-profile on signup
-- ============================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'STUDENT')
  );
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE LOG 'handle_new_user error: %', SQLERRM;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- ============================================
-- DONE! You should see "Success. No rows returned."
-- Now go to Authentication -> Providers -> Email
-- and UNCHECK "Confirm email" for development.
-- ============================================
