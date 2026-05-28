"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { showToast } from "@/components/Toast";
import { ClipboardList, Check, X, Clock, Loader2, Save, Users } from "lucide-react";
import type { Course, Section, Profile, AttendanceStatus } from "@/types";

interface Assignment {
    id: string;
    course: Course;
    section: Section;
}

interface StudentEntry {
    studentSectionId: string;
    name: string;
    studentId: string;
    status: AttendanceStatus;
}

export default function AttendancePage() {
    const { profile } = useAuth();
    const supabase = createClient();
    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [selectedAssignment, setSelectedAssignment] = useState("");
    const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
    const [students, setStudents] = useState<StudentEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [studentsLoading, setStudentsLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [existingSession, setExistingSession] = useState<string | null>(null);

    useEffect(() => {
        const fetchAssignments = async () => {
            if (!profile) return;
            const { data } = await supabase
                .from("teacher_assignments")
                .select("id, course:courses(*), section:sections(*)")
                .eq("user_id", profile.id);
            setAssignments((data as unknown as Assignment[]) || []);
            setLoading(false);
        };
        fetchAssignments();
    }, [profile]);

    const loadStudents = async () => {
        if (!selectedAssignment) return;
        setStudentsLoading(true);

        const assignment = assignments.find((a) => a.id === selectedAssignment);
        if (!assignment) return;

        // Get students in this section
        const { data: sectionStudents } = await supabase
            .from("student_sections")
            .select("id, profile:profiles(*)")
            .eq("section_id", assignment.section.id);

        // Check for existing session
        const { data: session } = await supabase
            .from("attendance_sessions")
            .select("id")
            .eq("teacher_assignment_id", selectedAssignment)
            .eq("date", date)
            .single();

        let existingRecords: Record<string, AttendanceStatus> = {};
        if (session) {
            setExistingSession(session.id);
            const { data: records } = await supabase
                .from("attendance_records")
                .select("student_section_id, status")
                .eq("session_id", session.id);
            existingRecords = (records || []).reduce((acc, r) => {
                acc[r.student_section_id] = r.status as AttendanceStatus;
                return acc;
            }, {} as Record<string, AttendanceStatus>);
        } else {
            setExistingSession(null);
        }

        const entries: StudentEntry[] = (sectionStudents || []).map((ss) => ({
            studentSectionId: ss.id,
            name: (ss.profile as unknown as Profile)?.name || "Unknown",
            studentId: (ss.profile as unknown as Profile)?.student_id || "—",
            status: existingRecords[ss.id] || "PRESENT",
        }));

        setStudents(entries);
        setStudentsLoading(false);
    };

    useEffect(() => {
        if (selectedAssignment && date) loadStudents();
    }, [selectedAssignment, date]);

    const toggleStatus = (idx: number) => {
        const order: AttendanceStatus[] = ["PRESENT", "ABSENT", "LATE"];
        setStudents((prev) =>
            prev.map((s, i) =>
                i === idx ? { ...s, status: order[(order.indexOf(s.status) + 1) % 3] } : s
            )
        );
    };

    const saveAttendance = async () => {
        if (!selectedAssignment || students.length === 0) return;
        setSaving(true);

        let sessionId = existingSession;

        if (!sessionId) {
            const { data: newSession, error } = await supabase
                .from("attendance_sessions")
                .insert({ teacher_assignment_id: selectedAssignment, date })
                .select("id")
                .single();
            if (error) { showToast(error.message, "error"); setSaving(false); return; }
            sessionId = newSession.id;
        } else {
            // Delete existing records to re-create
            await supabase.from("attendance_records").delete().eq("session_id", sessionId);
        }

        const records = students.map((s) => ({
            session_id: sessionId!,
            student_section_id: s.studentSectionId,
            status: s.status,
        }));

        const { error } = await supabase.from("attendance_records").insert(records);
        if (error) { showToast(error.message, "error"); setSaving(false); return; }

        showToast("Attendance saved!", "success");
        setSaving(false);
        setExistingSession(sessionId);
    };

    const getStatusStyle = (status: AttendanceStatus) => {
        switch (status) {
            case "PRESENT": return "bg-emerald-500/20 border-emerald-500/40 text-emerald-400";
            case "ABSENT": return "bg-red-500/20 border-red-500/40 text-red-400";
            case "LATE": return "bg-amber-500/20 border-amber-500/40 text-amber-400";
        }
    };

    const getStatusIcon = (status: AttendanceStatus) => {
        switch (status) {
            case "PRESENT": return <Check size={18} />;
            case "ABSENT": return <X size={18} />;
            case "LATE": return <Clock size={18} />;
        }
    };

    if (!profile) return null;
    if (profile.role !== "TEACHER") return <div className="text-red-400 text-center py-20">Access Denied</div>;

    if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 text-blue-400 animate-spin" /></div>;

    return (
        <div className="animate-slide-up">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                    <ClipboardList className="text-emerald-400" size={26} /> Take Attendance
                </h1>
                <p className="text-slate-400 text-sm mt-1">Select a course and date to mark attendance</p>
            </div>

            {/* Selectors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Course / Section</label>
                    <select
                        value={selectedAssignment}
                        onChange={(e) => setSelectedAssignment(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all"
                    >
                        <option value="" className="bg-slate-900">Select course</option>
                        {assignments.map((a) => (
                            <option key={a.id} value={a.id} className="bg-slate-900">
                                {a.course?.code} - {a.course?.name} ({a.section?.name})
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Date</label>
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all"
                    />
                </div>
            </div>

            {/* Student Grid */}
            {studentsLoading ? (
                <div className="flex items-center justify-center py-16">
                    <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
                </div>
            ) : students.length > 0 ? (
                <>
                    {/* Summary */}
                    <div className="flex gap-4 mb-6">
                        <div className="flex items-center gap-2 text-sm">
                            <div className="w-3 h-3 rounded-full bg-emerald-500" />
                            <span className="text-slate-400">Present: {students.filter((s) => s.status === "PRESENT").length}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                            <div className="w-3 h-3 rounded-full bg-red-500" />
                            <span className="text-slate-400">Absent: {students.filter((s) => s.status === "ABSENT").length}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                            <div className="w-3 h-3 rounded-full bg-amber-500" />
                            <span className="text-slate-400">Late: {students.filter((s) => s.status === "LATE").length}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
                        {students.map((student, idx) => (
                            <button
                                key={student.studentSectionId}
                                onClick={() => toggleStatus(idx)}
                                className={`relative p-4 rounded-2xl border-2 transition-all duration-200 hover:scale-[1.02] text-left ${getStatusStyle(student.status)}`}
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-sm font-bold">
                                        {student.name.charAt(0)}
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        {getStatusIcon(student.status)}
                                        <span className="text-xs font-semibold uppercase">{student.status}</span>
                                    </div>
                                </div>
                                <p className="text-sm font-medium text-white">{student.name}</p>
                                <p className="text-xs opacity-70 font-mono mt-0.5">{student.studentId}</p>
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={saveAttendance}
                        disabled={saving}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold text-sm hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                    >
                        {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                        {saving ? "Saving..." : existingSession ? "Update Attendance" : "Save Attendance"}
                    </button>
                </>
            ) : selectedAssignment ? (
                <div className="text-center py-16 text-slate-500">
                    <Users size={48} className="mx-auto mb-4 opacity-30" />
                    <p>No students enrolled in this section.</p>
                </div>
            ) : null}
        </div>
    );
}
