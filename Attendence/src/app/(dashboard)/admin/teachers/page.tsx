"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";
import { showToast } from "@/components/Toast";
import { UserCog, Plus } from "lucide-react";
import type { Profile } from "@/types";

export default function TeachersPage() {
    const { profile } = useAuth();
    const supabase = createClient();
    const [teachers, setTeachers] = useState<Profile[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("password123");

    const fetchData = async () => {
        const { data } = await supabase.from("profiles").select("*").eq("role", "TEACHER").order("name");
        setTeachers(data || []);
        setLoading(false);
    };

    useEffect(() => { fetchData(); }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();

        // Use server-side API to create user (prevents session hijacking)
        const res = await fetch("/api/create-user", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password, name, role: "TEACHER" }),
        });
        const result = await res.json();
        if (!res.ok) { showToast(result.error, "error"); return; }

        showToast("Teacher created!", "success");
        setModalOpen(false); setName(""); setEmail(""); setPassword("password123");
        fetchData();
    };

    const handleDelete = async (row: Record<string, unknown>) => {
        if (!confirm("Delete this teacher?")) return;
        const { error } = await supabase.from("profiles").delete().eq("id", row.id as string);
        if (error) { showToast(error.message, "error"); return; }
        showToast("Teacher removed!", "success");
        fetchData();
    };

    if (!profile) return null;
    if (profile.role !== "ADMIN") return <div className="text-red-400 text-center py-20">Access Denied</div>;

    return (
        <div className="animate-slide-up">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                        <UserCog className="text-amber-400" size={26} /> Teachers
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Manage teacher accounts</p>
                </div>
                <button onClick={() => setModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-white text-sm font-semibold hover:from-amber-600 hover:to-amber-700 transition-all shadow-lg shadow-amber-500/20">
                    <Plus size={18} /> Add Teacher
                </button>
            </div>
            <DataTable
                columns={[
                    { key: "name", label: "Name" },
                    { key: "email", label: "Email" },
                    { key: "created_at", label: "Joined", render: (row) => new Date(row.created_at as string).toLocaleDateString() },
                ]}
                data={teachers as unknown as Record<string, unknown>[]}
                onDelete={handleDelete}
                loading={loading}
                emptyMessage="No teachers yet."
            />
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Teacher">
                <form onSubmit={handleCreate} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Dr. John Smith" required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="teacher@example.com" required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
                        <input type="text" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="password123"
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all" />
                    </div>
                    <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-white font-semibold text-sm hover:from-amber-600 hover:to-amber-700 transition-all shadow-lg shadow-amber-500/20">
                        Create Teacher
                    </button>
                </form>
            </Modal>
        </div>
    );
}
