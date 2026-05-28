export type UserRole = "SUPER_ADMIN" | "ADMIN" | "TEACHER" | "STUDENT";

export type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE";

export interface Profile {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    student_id: string | null;
    department_id: string | null;
    created_at: string;
}

export interface Institution {
    id: string;
    name: string;
    created_at: string;
}

export interface Department {
    id: string;
    name: string;
    institution_id: string;
    created_at: string;
    institution?: Institution;
}

export interface Level {
    id: string;
    name: string;
    department_id: string;
    created_at: string;
    department?: Department;
}

export interface Term {
    id: string;
    name: string;
    level_id: string;
    created_at: string;
    level?: Level;
}

export interface Course {
    id: string;
    name: string;
    code: string;
    term_id: string;
    created_at: string;
    term?: Term;
}

export interface Section {
    id: string;
    name: string;
    term_id: string;
    created_at: string;
    term?: Term;
}

export interface StudentSection {
    id: string;
    user_id: string;
    section_id: string;
    profile?: Profile;
    section?: Section;
}

export interface TeacherAssignment {
    id: string;
    user_id: string;
    section_id: string;
    course_id: string;
    profile?: Profile;
    section?: Section;
    course?: Course;
}

export interface AttendanceSession {
    id: string;
    teacher_assignment_id: string;
    date: string;
    created_at: string;
    teacher_assignment?: TeacherAssignment;
}

export interface AttendanceRecord {
    id: string;
    session_id: string;
    student_section_id: string;
    status: AttendanceStatus;
    session?: AttendanceSession;
    student_section?: StudentSection;
}
