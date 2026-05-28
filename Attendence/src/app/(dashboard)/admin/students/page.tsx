"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";
import { showToast } from "@/components/Toast";
import { Users, Plus, UserPlus } from "lucide-react";
import type { Profile, Section, StudentSection, Term, Level } from "@/types";

export default function StudentsPage() {
    const { profile } = useAuth();
    const supabase = createClient();
    const [students, setStudents] = useState<Profile[]>([]);
    const [sections, setSections] = useState<Section[]>([]);
    const [enrollments, setEnrollments] = useState<(StudentSection & { profile: Profile; section: Section })[]>([]);
    const [loading, setLoading] = useState(true);

    // Create student modal
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [studentIdVal, setStudentIdVal] = useState("");
    const [password, setPassword] = useState("password123");
    const [createSectionId, setCreateSectionId] = useState("");

    // Enroll modal
    const [enrollModalOpen, setEnrollModalOpen] = useState(false);
    const [enrollUserId, setEnrollUserId] = useState("");
    const [enrollSectionId, setEnrollSectionId] = useState("");

    const fetchData = async () => {
        if (!profile) return;

        const [{ data: levelsData }, { data: termsData }, { data: allSections }, { data: studs }, { data: enrls }] = await Promise.all([
            supabase.from("levels").select("*"),
            supabase.from("terms").select("*"),
            supabase.from("sections").select("*").order("name"),
            supabase.from("profiles").select("*").eq("role", "STUDENT").order("name"),
            supabase.from("student_sections").select("*, profile:profiles(*), section:sections(*)").order("section_id"),
        ]);

        // Filter levels to admin's department (if assigned), otherwise show all
        const filteredLevels = profile.department_id
            ? (levelsData || []).filter((l) => l.department_id === profile.department_id)
            : (levelsData || []);

        const levelIds = filteredLevels.map((l) => l.id);
        const deptTermIds = (termsData || []).filter((t) => levelIds.includes(t.level_id)).map((t) => t.id);
        const deptSections = (allSections || []).filter((s) => deptTermIds.includes(s.term_id));

        setSections(deptSections);
        setStudents(studs || []);

        // Filter enrollments to department sections
        const deptSectionIds = deptSections.map((s) => s.id);
        const deptEnrollments = (enrls || []).filter((e) => deptSectionIds.includes(e.section_id));
        setEnrollments(deptEnrollments as (StudentSection & { profile: Profile; section: Section })[]);
        setLoading(false);
    };

    useEffect(() => { fetchData(); }, [profile]);

    const handleCreateStudent = async (e: React.FormEvent) => {
        e.preventDefault();

        // Use server-side API to create user (prevents session hijacking)
        const res = await fetch("/api/create-user", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password, name, role: "STUDENT", student_id: studentIdVal }),
        });
        const result = await res.json();
        if (!res.ok) { showToast(result.error, "error"); return; }

        // Auto-enroll in section if selected
        if (result.user && createSectionId) {
            await supabase.from("student_sections").insert({
                user_id: result.user.id,
                section_id: createSectionId,
            });
        }

        showToast("Student created!", "success");
        setCreateModalOpen(false);
        setName(""); setEmail(""); setStudentIdVal(""); setPassword("password123"); setCreateSectionId("");
        fetchData();
    };

    const handleEnroll = async (e: React.FormEvent) => {
        e.preventDefault();
        const { error } = await supabase.from("student_sections").insert({
            user_id: enrollUserId,
            section_id: enrollSectionId,
        });
        if (error) { showToast(error.message, "error"); return; }
        showToast("Student enrolled!", "success");
        setEnrollModalOpen(false);
        fetchData();
    };

    const handleDeleteStudent = async (row: Record<string, unknown>) => {
        if (!confirm("Delete this student?")) return;
        const { error } = await supabase.from("profiles").delete().eq("id", row.id as string);
        if (error) { showToast(error.message, "error"); return; }
        showToast("Student removed!", "success");
        fetchData();
    };

    const handleRemoveEnrollment = async (row: Record<string, unknown>) => {
        if (!confirm("Remove this enrollment?")) return;
        const { error } = await supabase.from("student_sections").delete().eq("id", row.id as string);
        if (error) { showToast(error.message, "error"); return; }
        showToast("Enrollment removed!", "success");
        fetchData();
    };

    if (!profile) return null;
    if (profile.role !== "ADMIN") return <div className="text-red-400 text-center py-20">Access Denied</div>;

    return (
        <div className="animate-slide-up space-y-10">
            {/* Students List */}
            <div>
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                            <Users className="text-emerald-400" size={26} /> Students
                        </h1>
                        <p className="text-slate-400 text-sm mt-1">Manage student accounts</p>
                    </div>
                    <button onClick={() => setCreateModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-semibold hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-lg shadow-emerald-500/20">
                        <Plus size={18} /> Add Student
                    </button>
                </div>
                <DataTable
                    columns={[
                        { key: "name", label: "Name" },
                        { key: "email", label: "Email" },
                        { key: "student_id", label: "Student ID", render: (row) => <span className="font-mono text-emerald-400">{(row.student_id as string) || "—"}</span> },
                    ]}
                    data={students as unknown as Record<string, unknown>[]}
                    onDelete={handleDeleteStudent}
                    loading={loading}
                    emptyMessage="No students yet."
                />
            </div>

            {/* Enrollments */}
            <div>
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-white flex items-center gap-3">
                            <UserPlus className="text-cyan-400" size={22} /> Section Enrollments
                        </h2>
                        <p className="text-slate-400 text-sm mt-1">Assign students to sections</p>
                    </div>
                    <button onClick={() => { setEnrollUserId(students[0]?.id || ""); setEnrollSectionId(sections[0]?.id || ""); setEnrollModalOpen(true); }}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 text-white text-sm font-semibold hover:from-cyan-600 hover:to-cyan-700 transition-all shadow-lg shadow-cyan-500/20">
                        <Plus size={18} /> Enroll Student
                    </button>
                </div>
                <DataTable
                    columns={[
                        { key: "profile", label: "Student", render: (row) => (row.profile as Profile)?.name || "—" },
                        { key: "section", label: "Section", render: (row) => (row.section as Section)?.name || "—" },
                    ]}
                    data={enrollments as unknown as Record<string, unknown>[]}
                    onDelete={handleRemoveEnrollment}
                    loading={loading}
                    emptyMessage="No enrollments yet."
                />
            </div>

            {/* Create Student Modal */}
            <Modal isOpen={createModalOpen} onClose={() => setCreateModalOpen(false)} title="Create Student">
                <form onSubmit={handleCreateStudent} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Student name" required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="student@example.com" required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Student ID</label>
                        <input type="text" value={studentIdVal} onChange={(e) => setStudentIdVal(e.target.value)} placeholder="e.g. STU-0001" required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
                        <input type="text" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="password123"
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Section (optional)</label>
                        <select value={createSectionId} onChange={(e) => setCreateSectionId(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all">
                            <option value="" className="bg-slate-900">No section yet</option>
                            {sections.map((s) => <option key={s.id} value={s.id} className="bg-slate-900">{s.name}</option>)}
                        </select>
                    </div>
                    <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold text-sm hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-lg shadow-emerald-500/20">
                        Create Student
                    </button>
                </form>
            </Modal>

            {/* Enroll Modal */}
            <Modal isOpen={enrollModalOpen} onClose={() => setEnrollModalOpen(false)} title="Enroll Student in Section">
                <form onSubmit={handleEnroll} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Student</label>
                        <select value={enrollUserId} onChange={(e) => setEnrollUserId(e.target.value)} required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/40 transition-all">
                            <option value="" className="bg-slate-900">Select student</option>
                            {students.map((s) => <option key={s.id} value={s.id} className="bg-slate-900">{s.name} ({s.student_id})</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Section</label>
                        <select value={enrollSectionId} onChange={(e) => setEnrollSectionId(e.target.value)} required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/40 transition-all">
                            <option value="" className="bg-slate-900">Select section</option>
                            {sections.map((s) => <option key={s.id} value={s.id} className="bg-slate-900">{s.name}</option>)}
                        </select>
                    </div>
                    <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 text-white font-semibold text-sm hover:from-cyan-600 hover:to-cyan-700 transition-all shadow-lg shadow-cyan-500/20">
                        Enroll
                    </button>
                </form>
            </Modal>
        </div>
    );
}
