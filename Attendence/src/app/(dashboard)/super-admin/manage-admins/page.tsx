"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";
import { showToast } from "@/components/Toast";
import { ShieldCheck, Plus } from "lucide-react";
import type { Profile, Department } from "@/types";

export default function ManageAdminsPage() {
    const { profile } = useAuth();
    const supabase = createClient();
    const [admins, setAdmins] = useState<(Profile & { department?: Department })[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("admin123");
    const [departmentId, setDepartmentId] = useState("");

    const fetchData = async () => {
        const [{ data: a }, { data: d }] = await Promise.all([
            supabase.from("profiles").select("*").eq("role", "ADMIN").order("name"),
            supabase.from("departments").select("*").order("name"),
        ]);
        // Manually join department info
        const adminsWithDept = (a || []).map((admin) => ({
            ...admin,
            department: (d || []).find((dept) => dept.id === admin.department_id),
        }));
        setAdmins(adminsWithDept);
        setDepartments(d || []);
        setLoading(false);
    };

    useEffect(() => { fetchData(); }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();

        // Use server-side API to create user (prevents session hijacking)
        const res = await fetch("/api/create-user", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password, name, role: "ADMIN", department_id: departmentId }),
        });
        const result = await res.json();
        if (!res.ok) { showToast(result.error, "error"); return; }

        showToast("Admin created and assigned to department!", "success");
        setModalOpen(false);
        setName(""); setEmail(""); setPassword("admin123"); setDepartmentId("");
        fetchData();
    };

    const handleDelete = async (row: Record<string, unknown>) => {
        if (!confirm("Remove this admin?")) return;
        const { error } = await supabase.from("profiles").delete().eq("id", row.id as string);
        if (error) { showToast(error.message, "error"); return; }
        showToast("Admin removed!", "success");
        fetchData();
    };

    const handleUpdateDept = async (adminId: string, newDeptId: string) => {
        const { error } = await supabase
            .from("profiles")
            .update({ department_id: newDeptId || null })
            .eq("id", adminId);
        if (error) { showToast(error.message, "error"); return; }
        showToast("Department updated!", "success");
        fetchData();
    };

    if (!profile) return null;
    if (profile.role !== "SUPER_ADMIN") return <div className="text-red-400 text-center py-20">Access Denied</div>;

    return (
        <div className="animate-slide-up">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                        <ShieldCheck className="text-blue-400" size={26} /> Manage Admins
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Create admin accounts and assign them to departments</p>
                </div>
                <button onClick={() => { setName(""); setEmail(""); setPassword("admin123"); setDepartmentId(departments[0]?.id || ""); setModalOpen(true); }}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-semibold hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg shadow-blue-500/20">
                    <Plus size={18} /> Create Admin
                </button>
            </div>

            <DataTable
                columns={[
                    { key: "name", label: "Name" },
                    { key: "email", label: "Email" },
                    {
                        key: "department_id", label: "Department", render: (row) => {
                            const admin = row as unknown as (Profile & { department?: Department });
                            return (
                                <select
                                    value={(row.department_id as string) || ""}
                                    onChange={(e) => handleUpdateDept(row.id as string, e.target.value)}
                                    className="px-2 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                                >
                                    <option value="" className="bg-slate-900">No department</option>
                                    {departments.map((d) => (
                                        <option key={d.id} value={d.id} className="bg-slate-900">{d.name}</option>
                                    ))}
                                </select>
                            );
                        },
                    },
                    { key: "created_at", label: "Created", render: (row) => new Date(row.created_at as string).toLocaleDateString() },
                ]}
                data={admins as unknown as Record<string, unknown>[]}
                onDelete={handleDelete}
                loading={loading}
                emptyMessage="No admins yet. Create the first one!"
            />

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Admin Account">
                <form onSubmit={handleCreate} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Admin name" required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@example.com" required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
                        <input type="text" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="admin123"
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Department</label>
                        <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all">
                            <option value="" className="bg-slate-900">Select department</option>
                            {departments.map((d) => <option key={d.id} value={d.id} className="bg-slate-900">{d.name}</option>)}
                        </select>
                    </div>
                    <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold text-sm hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg shadow-blue-500/20">
                        Create Admin
                    </button>
                </form>
            </Modal>
        </div>
    );
}
