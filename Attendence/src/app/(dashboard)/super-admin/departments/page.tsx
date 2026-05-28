"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";
import { showToast } from "@/components/Toast";
import { Layers, Plus } from "lucide-react";
import type { Department, Institution } from "@/types";

export default function DepartmentsPage() {
    const { profile } = useAuth();
    const supabase = createClient();
    const [departments, setDepartments] = useState<(Department & { institution: Institution })[]>([]);
    const [institutions, setInstitutions] = useState<Institution[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editItem, setEditItem] = useState<Department | null>(null);
    const [name, setName] = useState("");
    const [institutionId, setInstitutionId] = useState("");

    const fetchData = async () => {
        const [{ data: depts }, { data: insts }] = await Promise.all([
            supabase.from("departments").select("*, institution:institutions(*)").order("created_at", { ascending: false }),
            supabase.from("institutions").select("*").order("name"),
        ]);
        setDepartments((depts as (Department & { institution: Institution })[]) || []);
        setInstitutions(insts || []);
        setLoading(false);
    };

    useEffect(() => { fetchData(); }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (editItem) {
            const { error } = await supabase.from("departments").update({ name, institution_id: institutionId }).eq("id", editItem.id);
            if (error) { showToast(error.message, "error"); return; }
            showToast("Department updated!", "success");
        } else {
            const { error } = await supabase.from("departments").insert({ name, institution_id: institutionId });
            if (error) { showToast(error.message, "error"); return; }
            showToast("Department created!", "success");
        }
        setModalOpen(false);
        setName("");
        setInstitutionId("");
        setEditItem(null);
        fetchData();
    };

    const handleDelete = async (row: Record<string, unknown>) => {
        if (!confirm("Delete this department? All levels and terms under it will also be deleted.")) return;
        const { error } = await supabase.from("departments").delete().eq("id", row.id as string);
        if (error) { showToast(error.message, "error"); return; }
        showToast("Department deleted!", "success");
        fetchData();
    };

    const openEdit = (row: Record<string, unknown>) => {
        const dept = row as unknown as Department;
        setEditItem(dept);
        setName(dept.name);
        setInstitutionId(dept.institution_id);
        setModalOpen(true);
    };

    const openCreate = () => {
        setEditItem(null);
        setName("");
        setInstitutionId(institutions[0]?.id || "");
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
                        <Layers className="text-purple-400" size={26} />
                        Departments
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Manage departments within institutions</p>
                </div>
                <button
                    onClick={openCreate}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 text-white text-sm font-semibold hover:from-purple-600 hover:to-purple-700 transition-all shadow-lg shadow-purple-500/20"
                >
                    <Plus size={18} /> Add Department
                </button>
            </div>

            <DataTable
                columns={[
                    { key: "name", label: "Department Name" },
                    {
                        key: "institution",
                        label: "Institution",
                        render: (row) => {
                            const inst = row.institution as Institution | null;
                            return inst?.name || "—";
                        },
                    },
                    {
                        key: "created_at",
                        label: "Created",
                        render: (row) => new Date(row.created_at as string).toLocaleDateString(),
                    },
                ]}
                data={departments as unknown as Record<string, unknown>[]}
                onEdit={openEdit}
                onDelete={handleDelete}
                loading={loading}
                emptyMessage="No departments yet. Create your first one!"
            />

            <Modal
                isOpen={modalOpen}
                onClose={() => { setModalOpen(false); setEditItem(null); }}
                title={editItem ? "Edit Department" : "Create Department"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Institution</label>
                        <select
                            value={institutionId}
                            onChange={(e) => setInstitutionId(e.target.value)}
                            required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/40 transition-all"
                        >
                            <option value="" className="bg-slate-900">Select institution</option>
                            {institutions.map((inst) => (
                                <option key={inst.id} value={inst.id} className="bg-slate-900">{inst.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Department Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Computer Science"
                            required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/40 transition-all"
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold text-sm hover:from-purple-600 hover:to-purple-700 transition-all shadow-lg shadow-purple-500/20"
                    >
                        {editItem ? "Update" : "Create"}
                    </button>
                </form>
            </Modal>
        </div>
    );
}
