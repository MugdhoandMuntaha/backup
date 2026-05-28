"use client";

import React, { useEffect } from "react";
import { AuthProvider } from "@/contexts/AuthContext";
import { ToastProvider } from "@/components/Toast";
import Sidebar from "@/components/Sidebar";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";

function DashboardContent({ children }: { children: React.ReactNode }) {
    const { loading, user, signOut } = useAuth();

    useEffect(() => {
        // If loading is done but no user, redirect to login
        if (!loading && !user) {
            window.location.href = "/login";
        }
    }, [loading, user]);

    if (loading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0a0f1c]">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-10 h-10 text-blue-400 animate-spin" />
                    <p className="text-slate-400 text-sm">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-[#0a0f1c]">
            <Sidebar />
            <main className="flex-1 ml-64 p-8 animate-fade-in">
                {children}
            </main>
        </div>
    );
}

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AuthProvider>
            <ToastProvider>
                <DashboardContent>{children}</DashboardContent>
            </ToastProvider>
        </AuthProvider>
    );
}
