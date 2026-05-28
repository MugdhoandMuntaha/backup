"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";
import { showToast } from "@/components/Toast";
import { GraduationCap, Plus } from "lucide-react";
import type { Level, Department } from "@/types";

export default function LevelsPage() {
    const { profile } = useAuth();
    const supabase = createClient();
    const [levels, setLevels] = useState<(Level & { department: Department })[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editItem, setEditItem] = useState<Level | null>(null);
    const [name, setName] = useState("");
    const [departmentId, setDepartmentId] = useState("");

    const fetchData = async () => {
        const [{ data: lvls }, { data: depts }] = await Promise.all([
            supabase.from("levels").select("*, department:departments(*)").order("created_at", { ascending: false }),
            supabase.from("departments").select("*").order("name"),
        ]);
        setLevels((lvls as (Level & { department: Department })[]) || []);
        setDepartments(depts || []);
        setLoading(false);
    };

    useEffect(() => { fetchData(); }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (editItem) {
            const { error } = await supabase.from("levels").update({ name, department_id: departmentId }).eq("id", editItem.id);
            if (error) { showToast(error.message, "error"); return; }
            showToast("Level updated!", "success");
        } else {
            const { error } = await supabase.from("levels").insert({ name, department_id: departmentId });
            if (error) { showToast(error.message, "error"); return; }
            showToast("Level created!", "success");
        }
        setModalOpen(false);
        setName("");
        setDepartmentId("");
        setEditItem(null);
        fetchData();
    };

    const handleDelete = async (row: Record<string, unknown>) => {
        if (!confirm("Delete this level? All terms under it will also be deleted.")) return;
        const { error } = await supabase.from("levels").delete().eq("id", row.id as string);
        if (error) { showToast(error.message, "error"); return; }
        showToast("Level deleted!", "success");
        fetchData();
    };

    const openEdit = (row: Record<string, unknown>) => {
        const lvl = row as unknown as Level;
        setEditItem(lvl);
        setName(lvl.name);
        setDepartmentId(lvl.department_id);
        setModalOpen(true);
    };

    const openCreate = () => {
        setEditItem(null);
        setName("");
        setDepartmentId(departments[0]?.id || "");
        setModalOpen(true);
    };

    if (!profile) return null;
    if (profile.role !== "SUPER_ADMIN") {
        return <div className="text-red-400 text-center py-20">Access Denied</div>;
    }

    return (
        <div className="animate-slide-up">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                        <GraduationCap className="text-emerald-400" size={26} />
                        Levels
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Manage academic levels within departments</p>
                </div>
                <button
                    onClick={openCreate}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-semibold hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-lg shadow-emerald-500/20"
                >
                    <Plus size={18} /> Add Level
                </button>
            </div>

            <DataTable
                columns={[
                    { key: "name", label: "Level Name" },
                    {
                        key: "department",
                        label: "Department",
                        render: (row) => {
                            const dept = row.department as Department | null;
                            return dept?.name || "—";
                        },
                    },
                    {
                        key: "created_at",
                        label: "Created",
                        render: (row) => new Date(row.created_at as string).toLocaleDateString(),
                    },
                ]}
                data={levels as unknown as Record<string, unknown>[]}
                onEdit={openEdit}
                onDelete={handleDelete}
                loading={loading}
                emptyMessage="No levels yet. Create your first one!"
            />

            <Modal
                isOpen={modalOpen}
                onClose={() => { setModalOpen(false); setEditItem(null); }}
                title={editItem ? "Edit Level" : "Create Level"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Department</label>
                        <select
                            value={departmentId}
                            onChange={(e) => setDepartmentId(e.target.value)}
                            required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all"
                        >
                            <option value="" className="bg-slate-900">Select department</option>
                            {departments.map((dept) => (
                                <option key={dept.id} value={dept.id} className="bg-slate-900">{dept.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Level Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Level 1"
                            required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all"
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold text-sm hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-lg shadow-emerald-500/20"
                    >
                        {editItem ? "Update" : "Create"}
                    </button>
                </form>
            </Modal>
        </div>
    );
}
