"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase";
import {
    ClipboardList,
    Eye,
    EyeOff,
    Loader2,
    ArrowLeft,
    ShieldCheck,
    UserCog,
    GraduationCap,
    Users,
} from "lucide-react";

const roleConfig: Record<string, { label: string; icon: React.ElementType; gradient: string; color: string }> = {
    super_admin: { label: "Super Admin", icon: ShieldCheck, gradient: "from-purple-500 to-violet-600", color: "purple" },
    admin: { label: "Admin", icon: UserCog, gradient: "from-blue-500 to-cyan-500", color: "blue" },
    teacher: { label: "Teacher", icon: GraduationCap, gradient: "from-emerald-500 to-teal-500", color: "emerald" },
    student: { label: "Student", icon: Users, gradient: "from-amber-500 to-orange-500", color: "amber" },
};

function LoginContent() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();
    const searchParams = useSearchParams();
    const supabase = createClient();

    const roleKey = searchParams.get("role") || "";
    const role = roleConfig[roleKey] || null;
    const RoleIcon = role?.icon || ClipboardList;

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        const { data, error: authError } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (authError) {
            setError(authError.message);
            setLoading(false);
            return;
        }

        // Verify the user has the correct role (if role was specified)
        if (roleKey && data.user) {
            const { data: profile } = await supabase
                .from("profiles")
                .select("role")
                .eq("id", data.user.id)
                .single();

            if (profile) {
                const expectedRole = roleKey.toUpperCase();
                if (profile.role !== expectedRole) {
                    await supabase.auth.signOut();
                    setError(`This account is not registered as ${role?.label}. Please select the correct role.`);
                    setLoading(false);
                    return;
                }
            }
        }

        router.push("/dashboard");
        router.refresh();
    };

    // Dynamic colors based on role
    const accentColor = role?.color || "blue";
    const ringClass = `focus:ring-${accentColor}-500/40 focus:border-${accentColor}-500/40`;

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 bg-[#0a0f1c]" />
            <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-500/10 blur-[120px]" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-purple-500/10 blur-[120px]" />
            <div className="absolute top-[40%] left-[50%] w-[300px] h-[300px] rounded-full bg-emerald-500/5 blur-[100px]" />

            <div
                className="absolute inset-0 opacity-[0.03]"
                style={{
                    backgroundImage:
                        "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
                    backgroundSize: "60px 60px",
                }}
            />

            {/* Login Card */}
            <div className="relative z-10 w-full max-w-md mx-4 animate-scale-in">
                {/* Back Button */}
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-6 transition-colors group"
                >
                    <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                    Back to role selection
                </Link>

                {/* Logo & Role Badge */}
                <div className="text-center mb-8">
                    <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br ${role ? role.gradient : "from-blue-500 to-emerald-500"} shadow-lg shadow-blue-500/25 mb-4`}>
                        <RoleIcon size={32} className="text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-white">AttendEase</h1>
                    {role && (
                        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.08]">
                            <RoleIcon size={14} className="text-slate-300" />
                            <span className="text-slate-300 text-sm font-medium">{role.label} Login</span>
                        </div>
                    )}
                    {!role && (
                        <p className="text-slate-400 text-sm mt-2">Student Attendance Management System</p>
                    )}
                </div>

                {/* Form Card */}
                <div className="bg-slate-900/80 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-8 shadow-2xl">
                    <h2 className="text-xl font-semibold text-white mb-1">
                        {role ? `Sign in as ${role.label}` : "Welcome back"}
                    </h2>
                    <p className="text-slate-400 text-sm mb-6">Enter your credentials to continue</p>

                    {error && (
                        <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-slide-up">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                required
                                className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    required
                                    className="w-full px-4 py-3 pr-12 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-3 rounded-xl bg-gradient-to-r ${role ? role.gradient : "from-blue-500 to-blue-600"} text-white font-semibold text-sm hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg`}
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                `Sign In${role ? ` as ${role.label}` : ""}`
                            )}
                        </button>
                    </form>

                    {roleKey === "super_admin" && (
                        <div className="mt-6 pt-4 border-t border-white/[0.06] text-center">
                            <p className="text-slate-500 text-sm">
                                Don&apos;t have an account?{" "}
                                <Link href="/register" className="text-purple-400 hover:text-purple-300 font-medium transition-colors">
                                    Register as Super Admin
                                </Link>
                            </p>
                        </div>
                    )}

                    {!roleKey && (
                        <div className="mt-6 pt-4 border-t border-white/[0.06] text-center">
                            <p className="text-slate-500 text-sm">
                                Don&apos;t have an account?{" "}
                                <Link href="/register" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
                                    Register as Super Admin
                                </Link>
                            </p>
                        </div>
                    )}
                </div>

                <p className="text-center text-slate-600 text-xs mt-6">
                    © 2024 AttendEase. All rights reserved.
                </p>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-[#0a0f1c]">
                <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            </div>
        }>
            <LoginContent />
        </Suspense>
    );
}
