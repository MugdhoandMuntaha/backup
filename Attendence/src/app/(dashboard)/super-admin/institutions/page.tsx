"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";
import { showToast } from "@/components/Toast";
import { Building2, Plus } from "lucide-react";
import type { Institution } from "@/types";

export default function InstitutionsPage() {
    const { profile } = useAuth();
    const supabase = createClient();
    const [institutions, setInstitutions] = useState<Institution[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editItem, setEditItem] = useState<Institution | null>(null);
    const [name, setName] = useState("");

    const fetchData = async () => {
        const { data } = await supabase.from("institutions").select("*").order("created_at", { ascending: false });
        setInstitutions(data || []);
        setLoading(false);
    };

    useEffect(() => { fetchData(); }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (editItem) {
            const { error } = await supabase.from("institutions").update({ name }).eq("id", editItem.id);
            if (error) { showToast(error.message, "error"); return; }
            showToast("Institution updated!", "success");
        } else {
            const { error } = await supabase.from("institutions").insert({ name });
            if (error) { showToast(error.message, "error"); return; }
            showToast("Institution created!", "success");
        }
        setModalOpen(false);
        setName("");
        setEditItem(null);
        fetchData();
    };

    const handleDelete = async (row: Record<string, unknown>) => {
        if (!confirm("Delete this institution? All departments, levels and terms under it will also be deleted.")) return;
        const { error } = await supabase.from("institutions").delete().eq("id", row.id as string);
        if (error) { showToast(error.message, "error"); return; }
        showToast("Institution deleted!", "success");
        fetchData();
    };

    const openEdit = (row: Record<string, unknown>) => {
        setEditItem(row as unknown as Institution);
        setName(row.name as string);
        setModalOpen(true);
    };

    const openCreate = () => {
        setEditItem(null);
        setName("");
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
                        <Building2 className="text-blue-400" size={26} />
                        Institutions
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Manage your educational institutions</p>
                </div>
                <button
                    onClick={openCreate}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-semibold hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg shadow-blue-500/20"
                >
                    <Plus size={18} /> Add Institution
                </button>
            </div>

            <DataTable
                columns={[
                    { key: "name", label: "Institution Name" },
                    {
                        key: "created_at",
                        label: "Created",
                        render: (row) => new Date(row.created_at as string).toLocaleDateString(),
                    },
                ]}
                data={institutions as unknown as Record<string, unknown>[]}
                onEdit={openEdit}
                onDelete={handleDelete}
                loading={loading}
                emptyMessage="No institutions yet. Create your first one!"
            />

            <Modal
                isOpen={modalOpen}
                onClose={() => { setModalOpen(false); setEditItem(null); setName(""); }}
                title={editItem ? "Edit Institution" : "Create Institution"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Institution Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. University of Technology"
                            required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all"
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold text-sm hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg shadow-blue-500/20"
                    >
                        {editItem ? "Update" : "Create"}
                    </button>
                </form>
            </Modal>
        </div>
    );
}
