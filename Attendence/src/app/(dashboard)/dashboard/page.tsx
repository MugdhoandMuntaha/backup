"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { createClient } from "@/lib/supabase";
import StatCard from "@/components/StatCard";
import {
    Building2,
    Users,
    BookOpen,
    GraduationCap,
    ClipboardList,
    UserCheck,
    Layers,
    BarChart3,
} from "lucide-react";

export default function DashboardPage() {
    const { profile } = useAuth();
    const supabase = createClient();
    const [stats, setStats] = useState<Record<string, number>>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            if (!profile) return;

            const counts: Record<string, number> = {};

            if (profile.role === "SUPER_ADMIN") {
                const [inst, dept, lvl, trm] = await Promise.all([
                    supabase.from("institutions").select("id", { count: "exact", head: true }),
                    supabase.from("departments").select("id", { count: "exact", head: true }),
                    supabase.from("levels").select("id", { count: "exact", head: true }),
                    supabase.from("terms").select("id", { count: "exact", head: true }),
                ]);
                counts.institutions = inst.count || 0;
                counts.departments = dept.count || 0;
                counts.levels = lvl.count || 0;
                counts.terms = trm.count || 0;
            }

            if (profile.role === "ADMIN") {
                const [courses, sections, students, teachers] = await Promise.all([
                    supabase.from("courses").select("id", { count: "exact", head: true }),
                    supabase.from("sections").select("id", { count: "exact", head: true }),
                    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "STUDENT"),
                    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "TEACHER"),
                ]);
                counts.courses = courses.count || 0;
                counts.sections = sections.count || 0;
                counts.students = students.count || 0;
                counts.teachers = teachers.count || 0;
            }

            if (profile.role === "TEACHER") {
                const [assignments, sessions] = await Promise.all([
                    supabase.from("teacher_assignments").select("id", { count: "exact", head: true }).eq("user_id", profile.id),
                    supabase.from("attendance_sessions").select("id, teacher_assignments!inner(user_id)", { count: "exact", head: true }).eq("teacher_assignments.user_id", profile.id),
                ]);
                counts.assignments = assignments.count || 0;
                counts.sessions = sessions.count || 0;
            }

            if (profile.role === "STUDENT") {
                const { data: enrollments } = await supabase
                    .from("student_sections")
                    .select("id")
                    .eq("user_id", profile.id);
                counts.enrollments = enrollments?.length || 0;
            }

            setStats(counts);
            setLoading(false);
        };

        fetchStats();
    }, [profile]);

    if (!profile) return null;

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return "Good Morning";
        if (hour < 17) return "Good Afternoon";
        return "Good Evening";
    };

    return (
        <div className="animate-slide-up">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-white">
                    {getGreeting()}, {profile.name?.split(" ")[0]} 👋
                </h1>
                <p className="text-slate-400 text-sm mt-1">
                    Here&apos;s an overview of your attendance system
                </p>
            </div>

            {/* Stats Grid */}
            {!loading && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {profile.role === "SUPER_ADMIN" && (
                        <>
                            <StatCard label="Institutions" value={stats.institutions || 0} icon={<Building2 size={22} />} color="blue" />
                            <StatCard label="Departments" value={stats.departments || 0} icon={<Layers size={22} />} color="purple" />
                            <StatCard label="Levels" value={stats.levels || 0} icon={<GraduationCap size={22} />} color="emerald" />
                            <StatCard label="Terms" value={stats.terms || 0} icon={<BookOpen size={22} />} color="amber" />
                        </>
                    )}

                    {profile.role === "ADMIN" && (
                        <>
                            <StatCard label="Courses" value={stats.courses || 0} icon={<BookOpen size={22} />} color="blue" />
                            <StatCard label="Sections" value={stats.sections || 0} icon={<Layers size={22} />} color="purple" />
                            <StatCard label="Students" value={stats.students || 0} icon={<Users size={22} />} color="emerald" />
                            <StatCard label="Teachers" value={stats.teachers || 0} icon={<GraduationCap size={22} />} color="amber" />
                        </>
                    )}

                    {profile.role === "TEACHER" && (
                        <>
                            <StatCard label="Assigned Courses" value={stats.assignments || 0} icon={<BookOpen size={22} />} color="blue" />
                            <StatCard label="Sessions Taken" value={stats.sessions || 0} icon={<ClipboardList size={22} />} color="emerald" />
                            <StatCard label="Reports" value="View" icon={<BarChart3 size={22} />} color="purple" />
                            <StatCard label="Today" value={new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} icon={<UserCheck size={22} />} color="amber" />
                        </>
                    )}

                    {profile.role === "STUDENT" && (
                        <>
                            <StatCard label="Enrolled Sections" value={stats.enrollments || 0} icon={<Layers size={22} />} color="blue" />
                            <StatCard label="Student ID" value={profile.student_id || "N/A"} icon={<UserCheck size={22} />} color="emerald" />
                            <StatCard label="Status" value="Active" icon={<GraduationCap size={22} />} color="purple" />
                            <StatCard label="Today" value={new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} icon={<ClipboardList size={22} />} color="amber" />
                        </>
                    )}
                </div>
            )}

            {loading && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-32 rounded-2xl bg-white/[0.03] border border-white/[0.06] animate-pulse" />
                    ))}
                </div>
            )}
        </div>
    );
}
