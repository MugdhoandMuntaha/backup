"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";
import { showToast } from "@/components/Toast";
import { BookOpen, Plus } from "lucide-react";
import type { Course, Term, Level } from "@/types";

export default function CoursesPage() {
    const { profile } = useAuth();
    const supabase = createClient();
    const [courses, setCourses] = useState<(Course & { term: Term })[]>([]);
    const [levels, setLevels] = useState<Level[]>([]);
    const [terms, setTerms] = useState<Term[]>([]);
    const [filteredTerms, setFilteredTerms] = useState<Term[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editItem, setEditItem] = useState<Course | null>(null);
    const [name, setName] = useState("");
    const [code, setCode] = useState("");
    const [selectedLevel, setSelectedLevel] = useState("");
    const [termId, setTermId] = useState("");

    const fetchData = async () => {
        if (!profile) return;

        const [{ data: l }, { data: t }, { data: c }] = await Promise.all([
            supabase.from("levels").select("*").order("name"),
            supabase.from("terms").select("*").order("name"),
            supabase.from("courses").select("*, term:terms(*)").order("created_at", { ascending: false }),
        ]);

        // Filter levels to admin's department (if assigned), otherwise show all
        const filteredLevels = profile.department_id
            ? (l || []).filter((lv) => lv.department_id === profile.department_id)
            : (l || []);

        setLevels(filteredLevels);
        setTerms(t || []);

        // Filter courses to only those under the visible levels
        const levelIds = filteredLevels.map((lv) => lv.id);
        const deptTerms = (t || []).filter((tm) => levelIds.includes(tm.level_id));
        const deptTermIds = deptTerms.map((tm) => tm.id);
        const deptCourses = (c || []).filter((co) => deptTermIds.includes(co.term_id));

        setCourses(deptCourses as (Course & { term: Term })[]);
        setLoading(false);
    };

    useEffect(() => { fetchData(); }, [profile]);

    // When selected level changes, filter terms
    useEffect(() => {
        if (selectedLevel) {
            setFilteredTerms(terms.filter((t) => t.level_id === selectedLevel));
            setTermId("");
        } else {
            setFilteredTerms([]);
        }
    }, [selectedLevel, terms]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const payload = { name, code, term_id: termId };
        if (editItem) {
            const { error } = await supabase.from("courses").update(payload).eq("id", editItem.id);
            if (error) { showToast(error.message, "error"); return; }
            showToast("Course updated!", "success");
        } else {
            const { error } = await supabase.from("courses").insert(payload);
            if (error) { showToast(error.message, "error"); return; }
            showToast("Course created!", "success");
        }
        closeModal(); fetchData();
    };

    const handleDelete = async (row: Record<string, unknown>) => {
        if (!confirm("Delete this course?")) return;
        const { error } = await supabase.from("courses").delete().eq("id", row.id as string);
        if (error) { showToast(error.message, "error"); return; }
        showToast("Course deleted!", "success"); fetchData();
    };

    const closeModal = () => { setModalOpen(false); setEditItem(null); setName(""); setCode(""); setSelectedLevel(""); setTermId(""); };

    const openEdit = (row: Record<string, unknown>) => {
        const c = row as unknown as Course;
        setEditItem(c); setName(c.name); setCode(c.code); setTermId(c.term_id);
        // Find the level for this term
        const term = terms.find((t) => t.id === c.term_id);
        if (term) setSelectedLevel(term.level_id);
        setModalOpen(true);
    };

    if (!profile) return null;
    if (profile.role !== "ADMIN") return <div className="text-red-400 text-center py-20">Access Denied</div>;

    return (
        <div className="animate-slide-up">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                        <BookOpen className="text-blue-400" size={26} /> Courses
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Manage courses under level-term</p>
                </div>
                <button onClick={() => { closeModal(); setModalOpen(true); }}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-semibold hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg shadow-blue-500/20">
                    <Plus size={18} /> Add Course
                </button>
            </div>
            <DataTable
                columns={[
                    { key: "code", label: "Code", render: (row) => <span className="font-mono text-blue-400">{row.code as string}</span> },
                    { key: "name", label: "Course Name" },
                    { key: "term", label: "Term", render: (row) => (row.term as Term)?.name || "—" },
                    { key: "created_at", label: "Created", render: (row) => new Date(row.created_at as string).toLocaleDateString() },
                ]}
                data={courses as unknown as Record<string, unknown>[]}
                onEdit={openEdit} onDelete={handleDelete} loading={loading}
                emptyMessage="No courses yet. Create your first one!"
            />
            <Modal isOpen={modalOpen} onClose={closeModal} title={editItem ? "Edit Course" : "Create Course"}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Level</label>
                        <select value={selectedLevel} onChange={(e) => setSelectedLevel(e.target.value)} required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all">
                            <option value="" className="bg-slate-900">Select level</option>
                            {levels.map((l) => <option key={l.id} value={l.id} className="bg-slate-900">{l.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Term</label>
                        <select value={termId} onChange={(e) => setTermId(e.target.value)} required disabled={!selectedLevel}
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all disabled:opacity-40">
                            <option value="" className="bg-slate-900">{selectedLevel ? "Select term" : "Select a level first"}</option>
                            {filteredTerms.map((t) => <option key={t.id} value={t.id} className="bg-slate-900">{t.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Course Code</label>
                        <input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. CS101" required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Course Name</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Intro to Programming" required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all" />
                    </div>
                    <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold text-sm hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg shadow-blue-500/20">
                        {editItem ? "Update" : "Create"}
                    </button>
                </form>
            </Modal>
        </div>
    );
}
