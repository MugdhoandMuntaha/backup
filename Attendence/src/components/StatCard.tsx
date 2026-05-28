"use client";

import React from "react";

interface StatCardProps {
    label: string;
    value: string | number;
    icon: React.ReactNode;
    color: string;
    trend?: string;
}

export default function StatCard({ label, value, icon, color, trend }: StatCardProps) {
    const colorMap: Record<string, string> = {
        blue: "from-blue-500/20 to-blue-600/5 border-blue-500/20 shadow-blue-500/5",
        emerald: "from-emerald-500/20 to-emerald-600/5 border-emerald-500/20 shadow-emerald-500/5",
        purple: "from-purple-500/20 to-purple-600/5 border-purple-500/20 shadow-purple-500/5",
        amber: "from-amber-500/20 to-amber-600/5 border-amber-500/20 shadow-amber-500/5",
        red: "from-red-500/20 to-red-600/5 border-red-500/20 shadow-red-500/5",
        cyan: "from-cyan-500/20 to-cyan-600/5 border-cyan-500/20 shadow-cyan-500/5",
    };

    const iconColorMap: Record<string, string> = {
        blue: "text-blue-400",
        emerald: "text-emerald-400",
        purple: "text-purple-400",
        amber: "text-amber-400",
        red: "text-red-400",
        cyan: "text-cyan-400",
    };

    return (
        <div
            className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br p-5 shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl ${colorMap[color] || colorMap.blue}`}
        >
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm text-slate-400 font-medium">{label}</p>
                    <p className="text-3xl font-bold text-white mt-1">{value}</p>
                    {trend && (
                        <p className="text-xs text-emerald-400 mt-2 font-medium">{trend}</p>
                    )}
                </div>
                <div className={`p-3 rounded-xl bg-white/[0.04] ${iconColorMap[color] || ""}`}>
                    {icon}
                </div>
            </div>
            <div className="absolute -bottom-4 -right-4 w-24 h-24 rounded-full bg-white/[0.02]" />
        </div>
    );
}
