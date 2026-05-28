"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import {
    LayoutDashboard,
    Building2,
    GraduationCap,
    Users,
    BookOpen,
    ClipboardList,
    BarChart3,
    UserCheck,
    LogOut,
    Menu,
    X,
    ChevronRight,
    Layers,
    Calendar,
    UserCog,
    Link2,
    ShieldCheck,
} from "lucide-react";

interface NavItem {
    label: string;
    href: string;
    icon: React.ReactNode;
}

const roleNavItems: Record<string, NavItem[]> = {
    SUPER_ADMIN: [
        { label: "Dashboard", href: "/dashboard", icon: <LayoutDashboard size={20} /> },
        { label: "Institutions", href: "/super-admin/institutions", icon: <Building2 size={20} /> },
        { label: "Departments", href: "/super-admin/departments", icon: <Layers size={20} /> },
        { label: "Levels", href: "/super-admin/levels", icon: <GraduationCap size={20} /> },
        { label: "Terms", href: "/super-admin/terms", icon: <Calendar size={20} /> },
        { label: "Manage Admins", href: "/super-admin/manage-admins", icon: <ShieldCheck size={20} /> },
    ],
    ADMIN: [
        { label: "Dashboard", href: "/dashboard", icon: <LayoutDashboard size={20} /> },
        { label: "Courses", href: "/admin/courses", icon: <BookOpen size={20} /> },
        { label: "Sections", href: "/admin/sections", icon: <Layers size={20} /> },
        { label: "Students", href: "/admin/students", icon: <Users size={20} /> },
        { label: "Teachers", href: "/admin/teachers", icon: <UserCog size={20} /> },
        { label: "Assignments", href: "/admin/assignments", icon: <Link2 size={20} /> },
    ],
    TEACHER: [
        { label: "Dashboard", href: "/dashboard", icon: <LayoutDashboard size={20} /> },
        { label: "My Courses", href: "/teacher/my-courses", icon: <BookOpen size={20} /> },
        { label: "Attendance", href: "/teacher/attendance", icon: <ClipboardList size={20} /> },
        { label: "Reports", href: "/teacher/reports", icon: <BarChart3 size={20} /> },
    ],
    STUDENT: [
        { label: "Dashboard", href: "/dashboard", icon: <LayoutDashboard size={20} /> },
        { label: "My Attendance", href: "/student/attendance", icon: <UserCheck size={20} /> },
    ],
};

export default function Sidebar() {
    const { profile, signOut } = useAuth();
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState(false);

    if (!profile) return null;

    const navItems = roleNavItems[profile.role] || [];

    const getRoleBadgeColor = (role: string) => {
        switch (role) {
            case "SUPER_ADMIN": return "bg-purple-500/20 text-purple-400 border-purple-500/30";
            case "ADMIN": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
            case "TEACHER": return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
            case "STUDENT": return "bg-amber-500/20 text-amber-400 border-amber-500/30";
            default: return "bg-gray-500/20 text-gray-400 border-gray-500/30";
        }
    };

    return (
        <aside
            className={`fixed left-0 top-0 h-screen z-50 flex flex-col transition-all duration-300 ease-in-out
        ${collapsed ? "w-[72px]" : "w-64"}
        bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950
        border-r border-white/[0.06] shadow-2xl`}
        >
            {/* Header */}
            <div className="flex items-center justify-between px-4 h-16 border-b border-white/[0.06]">
                {!collapsed && (
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center">
                            <ClipboardList size={18} className="text-white" />
                        </div>
                        <span className="font-semibold text-white text-sm">AttendEase</span>
                    </div>
                )}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="p-1.5 rounded-lg hover:bg-white/[0.06] text-slate-400 hover:text-white transition-colors"
                >
                    {collapsed ? <Menu size={20} /> : <X size={20} />}
                </button>
            </div>

            {/* User Info */}
            {!collapsed && (
                <div className="px-4 py-4 border-b border-white/[0.06]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold text-sm">
                            {profile.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">{profile.name}</p>
                            <span className={`inline-block mt-1 text-[10px] font-medium px-2 py-0.5 rounded-full border ${getRoleBadgeColor(profile.role)}`}>
                                {profile.role.replace("_", " ")}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group
                ${isActive
                                    ? "bg-blue-500/10 text-blue-400 shadow-lg shadow-blue-500/5"
                                    : "text-slate-400 hover:text-white hover:bg-white/[0.04]"
                                }
                ${collapsed ? "justify-center" : ""}`}
                            title={collapsed ? item.label : undefined}
                        >
                            <span className={`flex-shrink-0 transition-colors ${isActive ? "text-blue-400" : "text-slate-500 group-hover:text-slate-300"}`}>
                                {item.icon}
                            </span>
                            {!collapsed && (
                                <>
                                    <span className="flex-1">{item.label}</span>
                                    {isActive && <ChevronRight size={14} className="text-blue-400/60" />}
                                </>
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Sign Out */}
            <div className="px-3 py-4 border-t border-white/[0.06]">
                <button
                    onClick={signOut}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 w-full
            ${collapsed ? "justify-center" : ""}`}
                    title={collapsed ? "Sign Out" : undefined}
                >
                    <LogOut size={20} />
                    {!collapsed && <span>Sign Out</span>}
                </button>
            </div>
        </aside>
    );
}
