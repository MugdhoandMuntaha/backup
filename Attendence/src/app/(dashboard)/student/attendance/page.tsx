"use client";

import React, { useState } from "react";
import { createClient } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { UserCheck, Search, Loader2, Check, X, Clock } from "lucide-react";
import type { AttendanceStatus } from "@/types";

interface AttendanceEntry {
    date: string;
    course_name: string;
    course_code: string;
    section_name: string;
    status: AttendanceStatus;
}

export default function StudentAttendancePage() {
    const { profile } = useAuth();
    const supabase = createClient();
    const [studentIdInput, setStudentIdInput] = useState(profile?.student_id || "");
    const [records, setRecords] = useState<AttendanceEntry[]>([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const [studentName, setStudentName] = useState("");

    const searchAttendance = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setSearched(true);

        // Find student by student_id
        const { data: studentProfile } = await supabase
            .from("profiles")
            .select("id, name")
            .eq("student_id", studentIdInput)
            .single();

        if (!studentProfile) {
            setRecords([]);
            setStudentName("");
            setLoading(false);
            return;
        }

        setStudentName(studentProfile.name);

        // Get student_sections
        const { data: studentSections } = await supabase
            .from("student_sections")
            .select("id, section:sections(name)")
            .eq("user_id", studentProfile.id);

        if (!studentSections || studentSections.length === 0) {
            setRecords([]);
            setLoading(false);
            return;
        }

        const ssIds = studentSections.map((ss) => ss.id);

        // Get all attendance records for this student
        const { data: attendanceRecords } = await supabase
            .from("attendance_records")
            .select(`
        status,
        session:attendance_sessions(
          date,
          teacher_assignment:teacher_assignments(
            course:courses(name, code),
            section:sections(name)
          )
        )
      `)
            .in("student_section_id", ssIds)
            .order("session(date)", { ascending: false });

        const entries: AttendanceEntry[] = (attendanceRecords || []).map((r) => {
            const session = r.session as unknown as {
                date: string;
                teacher_assignment: {
                    course: { name: string; code: string };
                    section: { name: string };
                };
            };
            return {
                date: session?.date || "",
                course_name: session?.teacher_assignment?.course?.name || "—",
                course_code: session?.teacher_assignment?.course?.code || "—",
                section_name: session?.teacher_assignment?.section?.name || "—",
                status: r.status as AttendanceStatus,
            };
        });

        setRecords(entries);
        setLoading(false);
    };

    const getStatusBadge = (status: AttendanceStatus) => {
        const styles = {
            PRESENT: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
            ABSENT: "bg-red-500/20 text-red-400 border-red-500/30",
            LATE: "bg-amber-500/20 text-amber-400 border-amber-500/30",
        };
        const icons = {
            PRESENT: <Check size={12} />,
            ABSENT: <X size={12} />,
            LATE: <Clock size={12} />,
        };
        return (
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold ${styles[status]}`}>
                {icons[status]} {status}
            </span>
        );
    };

    const stats = {
        total: records.length,
        present: records.filter((r) => r.status === "PRESENT").length,
        absent: records.filter((r) => r.status === "ABSENT").length,
        late: records.filter((r) => r.status === "LATE").length,
    };

    const attendanceRate = stats.total > 0
        ? (((stats.present + stats.late) / stats.total) * 100).toFixed(1)
        : "0";

    if (!profile) return null;
    if (profile.role !== "STUDENT") return <div className="text-red-400 text-center py-20">Access Denied</div>;

    return (
        <div className="animate-slide-up">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                    <UserCheck className="text-blue-400" size={26} /> My Attendance
                </h1>
                <p className="text-slate-400 text-sm mt-1">View your attendance records by student ID</p>
            </div>

            {/* Search Box */}
            <form onSubmit={searchAttendance} className="flex gap-3 mb-8">
                <div className="flex-1 relative">
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                        type="text"
                        value={studentIdInput}
                        onChange={(e) => setStudentIdInput(e.target.value)}
                        placeholder="Enter your Student ID (e.g. STU-0001)"
                        required
                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all"
                    />
                </div>
                <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold text-sm hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50 flex items-center gap-2"
                >
                    {loading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
                    Search
                </button>
            </form>

            {loading ? (
                <div className="flex items-center justify-center py-16">
                    <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
                </div>
            ) : searched && records.length > 0 ? (
                <>
                    {/* Student Info + Stats */}
                    <div className="mb-6 p-5 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                        <div className="flex items-center justify-between flex-wrap gap-4">
                            <div>
                                <h2 className="text-lg font-semibold text-white">{studentName}</h2>
                                <p className="text-sm text-slate-400 font-mono">{studentIdInput}</p>
                            </div>
                            <div className="flex gap-6">
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-blue-400">{attendanceRate}%</p>
                                    <p className="text-xs text-slate-500">Attendance Rate</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-emerald-400">{stats.present}</p>
                                    <p className="text-xs text-slate-500">Present</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-red-400">{stats.absent}</p>
                                    <p className="text-xs text-slate-500">Absent</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-amber-400">{stats.late}</p>
                                    <p className="text-xs text-slate-500">Late</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Records Table */}
                    <div className="overflow-x-auto rounded-xl border border-white/[0.06]">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-slate-400 uppercase">Date</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-slate-400 uppercase">Course</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-slate-400 uppercase">Section</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-slate-400 uppercase">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/[0.04]">
                                {records.map((r, idx) => (
                                    <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                                        <td className="px-5 py-3.5 text-sm text-slate-300">
                                            {new Date(r.date).toLocaleDateString("en-US", { weekday: "short", year: "numeric", month: "short", day: "numeric" })}
                                        </td>
                                        <td className="px-5 py-3.5 text-sm text-slate-300">
                                            <span className="font-mono text-blue-400 mr-2">{r.course_code}</span>
                                            {r.course_name}
                                        </td>
                                        <td className="px-5 py-3.5 text-sm text-slate-300">{r.section_name}</td>
                                        <td className="px-5 py-3.5">{getStatusBadge(r.status)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            ) : searched ? (
                <div className="text-center py-16 text-slate-500">
                    <UserCheck size={48} className="mx-auto mb-4 opacity-30" />
                    <p>No attendance records found for this student ID.</p>
                </div>
            ) : null}
        </div>
    );
}
