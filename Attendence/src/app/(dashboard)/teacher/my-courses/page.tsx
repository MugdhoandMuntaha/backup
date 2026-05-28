"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { BookOpen, Users, Loader2 } from "lucide-react";
import type { Course, Section } from "@/types";

interface AssignmentWithDetails {
    id: string;
    course: Course;
    section: Section;
}

export default function MyCoursesPage() {
    const { profile } = useAuth();
    const supabase = createClient();
    const [assignments, setAssignments] = useState<AssignmentWithDetails[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (!profile) return;
            const { data } = await supabase
                .from("teacher_assignments")
                .select("id, course:courses(*), section:sections(*)")
                .eq("user_id", profile.id);
            setAssignments((data as unknown as AssignmentWithDetails[]) || []);
            setLoading(false);
        };
        fetchData();
    }, [profile]);

    if (!profile) return null;
    if (profile.role !== "TEACHER") return <div className="text-red-400 text-center py-20">Access Denied</div>;

    if (loading) {
        return <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 text-blue-400 animate-spin" /></div>;
    }

    return (
        <div className="animate-slide-up">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                    <BookOpen className="text-blue-400" size={26} /> My Courses
                </h1>
                <p className="text-slate-400 text-sm mt-1">Your assigned courses and sections</p>
            </div>

            {assignments.length === 0 ? (
                <div className="text-center py-20 text-slate-500">
                    <BookOpen size={48} className="mx-auto mb-4 opacity-30" />
                    <p>No courses assigned yet.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {assignments.map((a) => (
                        <div
                            key={a.id}
                            className="group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-br from-slate-900/80 to-slate-800/40 p-6 hover:border-blue-500/20 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-300"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-3 rounded-xl bg-blue-500/10">
                                    <BookOpen size={20} className="text-blue-400" />
                                </div>
                                <span className="text-xs font-mono text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-lg border border-blue-500/20">
                                    {a.course?.code}
                                </span>
                            </div>
                            <h3 className="text-lg font-semibold text-white mb-2">{a.course?.name}</h3>
                            <div className="flex items-center gap-2 text-slate-400 text-sm">
                                <Users size={14} />
                                <span>{a.section?.name}</span>
                            </div>
                            <div className="absolute -bottom-6 -right-6 w-20 h-20 rounded-full bg-blue-500/[0.03] group-hover:bg-blue-500/[0.06] transition-colors" />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
