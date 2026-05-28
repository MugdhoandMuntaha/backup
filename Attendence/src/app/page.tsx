"use client";

import React from "react";
import Link from "next/link";
import {
  ClipboardList,
  ShieldCheck,
  UserCog,
  GraduationCap,
  Users,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const roles = [
  {
    key: "super_admin",
    label: "Super Admin",
    description: "Manage institutions, departments, levels, terms, and admins",
    icon: ShieldCheck,
    gradient: "from-purple-500 to-violet-600",
    shadow: "shadow-purple-500/25",
    glow: "bg-purple-500/10",
    border: "border-purple-500/20 hover:border-purple-400/40",
    iconBg: "bg-purple-500/15",
    iconColor: "text-purple-400",
  },
  {
    key: "admin",
    label: "Admin",
    description: "Handle courses, sections, students, teachers, and assignments",
    icon: UserCog,
    gradient: "from-blue-500 to-cyan-500",
    shadow: "shadow-blue-500/25",
    glow: "bg-blue-500/10",
    border: "border-blue-500/20 hover:border-blue-400/40",
    iconBg: "bg-blue-500/15",
    iconColor: "text-blue-400",
  },
  {
    key: "teacher",
    label: "Teacher",
    description: "Take attendance, view assigned courses, and generate reports",
    icon: GraduationCap,
    gradient: "from-emerald-500 to-teal-500",
    shadow: "shadow-emerald-500/25",
    glow: "bg-emerald-500/10",
    border: "border-emerald-500/20 hover:border-emerald-400/40",
    iconBg: "bg-emerald-500/15",
    iconColor: "text-emerald-400",
  },
  {
    key: "student",
    label: "Student",
    description: "View your attendance records and track your progress",
    icon: Users,
    gradient: "from-amber-500 to-orange-500",
    shadow: "shadow-amber-500/25",
    glow: "bg-amber-500/10",
    border: "border-amber-500/20 hover:border-amber-400/40",
    iconBg: "bg-amber-500/15",
    iconColor: "text-amber-400",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden px-4">
      {/* Background */}
      <div className="absolute inset-0 bg-[#0a0f1c]" />
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-purple-500/8 blur-[150px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-500/8 blur-[150px]" />
      <div className="absolute top-[30%] right-[20%] w-[400px] h-[400px] rounded-full bg-emerald-500/5 blur-[120px]" />
      <div className="absolute bottom-[30%] left-[20%] w-[300px] h-[300px] rounded-full bg-amber-500/5 blur-[100px]" />

      {/* Grid */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Content */}
      <div className="relative z-10 w-full max-w-4xl animate-scale-in">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-emerald-500 shadow-2xl shadow-blue-500/30 mb-6 relative">
            <ClipboardList size={38} className="text-white" />
            <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg">
              <Sparkles size={12} className="text-white" />
            </div>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">
            Attend<span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">Ease</span>
          </h1>
          <p className="text-slate-400 text-base sm:text-lg mt-3 max-w-md mx-auto">
            Smart Student Attendance Management System
          </p>
        </div>

        {/* Role Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mb-10">
          {roles.map((role, i) => {
            const Icon = role.icon;
            return (
              <Link
                key={role.key}
                href={`/login?role=${role.key}`}
                className={`group relative flex items-start gap-4 p-5 sm:p-6 rounded-2xl bg-slate-900/60 backdrop-blur-xl border ${role.border} transition-all duration-300 hover:bg-slate-800/60 hover:scale-[1.02] hover:shadow-2xl`}
                style={{ animationDelay: `${i * 100}ms` }}
              >
                {/* Glow effect on hover */}
                <div className={`absolute inset-0 rounded-2xl ${role.glow} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />

                {/* Icon */}
                <div className={`relative flex-shrink-0 w-12 h-12 rounded-xl ${role.iconBg} flex items-center justify-center transition-transform duration-300 group-hover:scale-110`}>
                  <Icon size={24} className={role.iconColor} />
                </div>

                {/* Text */}
                <div className="relative flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white group-hover:text-white transition-colors">
                      {role.label}
                    </h3>
                    <ArrowRight
                      size={18}
                      className="text-slate-600 group-hover:text-white group-hover:translate-x-1 transition-all duration-300"
                    />
                  </div>
                  <p className="text-slate-500 text-sm mt-1 leading-relaxed group-hover:text-slate-400 transition-colors">
                    {role.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Register Link */}
        <div className="text-center">
          <p className="text-slate-500 text-sm">
            Setting up a new institution?{" "}
            <Link
              href="/register"
              className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
            >
              Register as Super Admin →
            </Link>
          </p>
        </div>

        <p className="text-center text-slate-700 text-xs mt-8">
          © 2024 AttendEase. All rights reserved.
        </p>
      </div>
    </div>
  );
}
