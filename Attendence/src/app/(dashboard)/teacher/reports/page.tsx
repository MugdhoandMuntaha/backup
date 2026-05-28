"use client";

import React, { useEffect, useState, useMemo } from "react";
import { createClient } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { BarChart3, Loader2 } from "lucide-react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend,
} from "recharts";
import type { Course, Section } from "@/types";

interface Assignment {
    id: string;
    course: Course;
    section: Section;
}

interface SessionRecord {
    date: string;
    records: { status: string; student_section_id: string }[];
}

type ReportPeriod = "daily" | "weekly" | "monthly" | "semester";

export default function ReportsPage() {
    const { profile } = useAuth();
    const supabase = createClient();
    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [selectedAssignment, setSelectedAssignment] = useState("");
    const [period, setPeriod] = useState<ReportPeriod>("weekly");
    const [sessions, setSessions] = useState<SessionRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [dataLoading, setDataLoading] = useState(false);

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

    useEffect(() => {
        if (!selectedAssignment) return;
        const fetchSessions = async () => {
            setDataLoading(true);
            const now = new Date();
            let startDate = new Date();

            switch (period) {
                case "daily": startDate = new Date(now); break;
                case "weekly": startDate.setDate(now.getDate() - 7); break;
                case "monthly": startDate.setMonth(now.getMonth() - 1); break;
                case "semester": startDate.setMonth(now.getMonth() - 6); break;
            }

            const { data } = await supabase
                .from("attendance_sessions")
                .select("date, records:attendance_records(status, student_section_id)")
                .eq("teacher_assignment_id", selectedAssignment)
                .gte("date", startDate.toISOString().split("T")[0])
                .order("date", { ascending: true });

            setSessions((data as unknown as SessionRecord[]) || []);
            setDataLoading(false);
        };
        fetchSessions();
    }, [selectedAssignment, period]);

    const barData = useMemo(() => {
        return sessions.map((s) => {
            const present = s.records.filter((r) => r.status === "PRESENT").length;
            const absent = s.records.filter((r) => r.status === "ABSENT").length;
            const late = s.records.filter((r) => r.status === "LATE").length;
            return {
                date: new Date(s.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
                Present: present,
                Absent: absent,
                Late: late,
            };
        });
    }, [sessions]);

    const pieData = useMemo(() => {
        let present = 0, absent = 0, late = 0;
        sessions.forEach((s) => {
            s.records.forEach((r) => {
                if (r.status === "PRESENT") present++;
                else if (r.status === "ABSENT") absent++;
                else late++;
            });
        });
        return [
            { name: "Present", value: present, color: "#10b981" },
            { name: "Absent", value: absent, color: "#ef4444" },
            { name: "Late", value: late, color: "#f59e0b" },
        ];
    }, [sessions]);

    const totalRecords = pieData.reduce((sum, d) => sum + d.value, 0);

    if (!profile) return null;
    if (profile.role !== "TEACHER") return <div className="text-red-400 text-center py-20">Access Denied</div>;

    if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 text-blue-400 animate-spin" /></div>;

    return (
        <div className="animate-slide-up">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                    <BarChart3 className="text-purple-400" size={26} /> Attendance Reports
                </h1>
                <p className="text-slate-400 text-sm mt-1">Generate attendance reports for your courses</p>
            </div>

            {/* Selectors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Course / Section</label>
                    <select
                        value={selectedAssignment}
                        onChange={(e) => setSelectedAssignment(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/40 transition-all"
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
                    <label className="block text-sm font-medium text-slate-300 mb-2">Period</label>
                    <div className="flex gap-2">
                        {(["daily", "weekly", "monthly", "semester"] as ReportPeriod[]).map((p) => (
                            <button
                                key={p}
                                onClick={() => setPeriod(p)}
                                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all border ${period === p
                                    ? "bg-purple-500/20 border-purple-500/40 text-purple-400"
                                    : "bg-white/[0.02] border-white/[0.08] text-slate-400 hover:text-white hover:bg-white/[0.04]"
                                    }`}
                            >
                                {p.charAt(0).toUpperCase() + p.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {dataLoading ? (
                <div className="flex items-center justify-center py-16">
                    <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
                </div>
            ) : selectedAssignment && sessions.length > 0 ? (
                <div className="space-y-8">
                    {/* Summary Cards */}
                    <div className="grid grid-cols-3 gap-4">
                        {pieData.map((d) => (
                            <div
                                key={d.name}
                                className="p-4 rounded-2xl border border-white/[0.06] bg-white/[0.02]"
                            >
                                <p className="text-sm text-slate-400">{d.name}</p>
                                <p className="text-2xl font-bold" style={{ color: d.color }}>{d.value}</p>
                                <p className="text-xs text-slate-500 mt-1">
                                    {totalRecords > 0 ? ((d.value / totalRecords) * 100).toFixed(1) : 0}%
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* Charts */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Bar Chart */}
                        <div className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                            <h3 className="text-sm font-semibold text-white mb-4">Daily Breakdown</h3>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={barData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="date" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                                    <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: "#1e293b",
                                            border: "1px solid rgba(255,255,255,0.1)",
                                            borderRadius: 12,
                                            color: "#fff",
                                        }}
                                    />
                                    <Bar dataKey="Present" fill="#10b981" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="Absent" fill="#ef4444" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="Late" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Pie Chart */}
                        <div className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
                            <h3 className="text-sm font-semibold text-white mb-4">Overall Distribution</h3>
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={100}
                                        innerRadius={60}
                                        paddingAngle={3}
                                    >
                                        {pieData.map((d) => (
                                            <Cell key={d.name} fill={d.color} />
                                        ))}
                                    </Pie>
                                    <Legend
                                        formatter={(value) => <span style={{ color: "#94a3b8", fontSize: 12 }}>{value}</span>}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: "#1e293b",
                                            border: "1px solid rgba(255,255,255,0.1)",
                                            borderRadius: 12,
                                            color: "#fff",
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            ) : selectedAssignment ? (
                <div className="text-center py-16 text-slate-500">
                    <BarChart3 size={48} className="mx-auto mb-4 opacity-30" />
                    <p>No attendance data found for this period.</p>
                </div>
            ) : null}
        </div>
    );
}
