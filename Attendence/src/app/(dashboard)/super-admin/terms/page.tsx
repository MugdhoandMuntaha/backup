"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";
import { showToast } from "@/components/Toast";
import { Calendar, Plus } from "lucide-react";
import type { Term, Level } from "@/types";

export default function TermsPage() {
    const { profile } = useAuth();
    const supabase = createClient();
    const [terms, setTerms] = useState<(Term & { level: Level })[]>([]);
    const [levels, setLevels] = useState<Level[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editItem, setEditItem] = useState<Term | null>(null);
    const [name, setName] = useState("");
    const [levelId, setLevelId] = useState("");

    const fetchData = async () => {
        const [{ data: trms }, { data: lvls }] = await Promise.all([
            supabase.from("terms").select("*, level:levels(*)").order("created_at", { ascending: false }),
            supabase.from("levels").select("*").order("name"),
        ]);
        setTerms((trms as (Term & { level: Level })[]) || []);
        setLevels(lvls || []);
        setLoading(false);
    };

    useEffect(() => { fetchData(); }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (editItem) {
            const { error } = await supabase.from("terms").update({ name, level_id: levelId }).eq("id", editItem.id);
            if (error) { showToast(error.message, "error"); return; }
            showToast("Term updated!", "success");
        } else {
            const { error } = await supabase.from("terms").insert({ name, level_id: levelId });
            if (error) { showToast(error.message, "error"); return; }
            showToast("Term created!", "success");
        }
        setModalOpen(false);
        setName("");
        setLevelId("");
        setEditItem(null);
        fetchData();
    };

    const handleDelete = async (row: Record<string, unknown>) => {
        if (!confirm("Delete this term?")) return;
        const { error } = await supabase.from("terms").delete().eq("id", row.id as string);
        if (error) { showToast(error.message, "error"); return; }
        showToast("Term deleted!", "success");
        fetchData();
    };

    const openEdit = (row: Record<string, unknown>) => {
        const trm = row as unknown as Term;
        setEditItem(trm);
        setName(trm.name);
        setLevelId(trm.level_id);
        setModalOpen(true);
    };

    const openCreate = () => {
        setEditItem(null);
        setName("");
        setLevelId(levels[0]?.id || "");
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
                        <Calendar className="text-amber-400" size={26} />
                        Terms
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Manage academic terms within levels</p>
                </div>
                <button
                    onClick={openCreate}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-white text-sm font-semibold hover:from-amber-600 hover:to-amber-700 transition-all shadow-lg shadow-amber-500/20"
                >
                    <Plus size={18} /> Add Term
                </button>
            </div>

            <DataTable
                columns={[
                    { key: "name", label: "Term Name" },
                    {
                        key: "level",
                        label: "Level",
                        render: (row) => {
                            const lvl = row.level as Level | null;
                            return lvl?.name || "—";
                        },
                    },
                    {
                        key: "created_at",
                        label: "Created",
                        render: (row) => new Date(row.created_at as string).toLocaleDateString(),
                    },
                ]}
                data={terms as unknown as Record<string, unknown>[]}
                onEdit={openEdit}
                onDelete={handleDelete}
                loading={loading}
                emptyMessage="No terms yet. Create your first one!"
            />

            <Modal
                isOpen={modalOpen}
                onClose={() => { setModalOpen(false); setEditItem(null); }}
                title={editItem ? "Edit Term" : "Create Term"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Level</label>
                        <select
                            value={levelId}
                            onChange={(e) => setLevelId(e.target.value)}
                            required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all"
                        >
                            <option value="" className="bg-slate-900">Select level</option>
                            {levels.map((lvl) => (
                                <option key={lvl.id} value={lvl.id} className="bg-slate-900">{lvl.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Term Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Term 1"
                            required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all"
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-white font-semibold text-sm hover:from-amber-600 hover:to-amber-700 transition-all shadow-lg shadow-amber-500/20"
                    >
                        {editItem ? "Update" : "Create"}
                    </button>
                </form>
            </Modal>
        </div>
    );
}
