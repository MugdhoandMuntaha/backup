"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";
import { showToast } from "@/components/Toast";
import { Link2, Plus } from "lucide-react";
import type { Profile, Section, Course, TeacherAssignment } from "@/types";

export default function AssignmentsPage() {
    const { profile } = useAuth();
    const supabase = createClient();
    const [assignments, setAssignments] = useState<(TeacherAssignment & { profile: Profile; section: Section; course: Course })[]>([]);
    const [teachers, setTeachers] = useState<Profile[]>([]);
    const [sections, setSections] = useState<Section[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [teacherId, setTeacherId] = useState("");
    const [sectionId, setSectionId] = useState("");
    const [courseId, setCourseId] = useState("");

    const fetchData = async () => {
        if (!profile) return;

        const [{ data: levelsData }, { data: termsData }, { data: allSects }, { data: allCourses }, { data: t }, { data: a }] = await Promise.all([
            supabase.from("levels").select("*"),
            supabase.from("terms").select("*"),
            supabase.from("sections").select("*").order("name"),
            supabase.from("courses").select("*").order("name"),
            supabase.from("profiles").select("*").eq("role", "TEACHER").order("name"),
            supabase.from("teacher_assignments").select("*, profile:profiles(*), section:sections(*), course:courses(*)"),
        ]);

        // Filter levels to admin's department (if assigned), otherwise show all
        const filteredLevels = profile.department_id
            ? (levelsData || []).filter((l) => l.department_id === profile.department_id)
            : (levelsData || []);

        const levelIds = filteredLevels.map((l) => l.id);
        const deptTermIds = (termsData || []).filter((tm) => levelIds.includes(tm.level_id)).map((tm) => tm.id);
        const deptSections = (allSects || []).filter((s) => deptTermIds.includes(s.term_id));
        const deptCourses = (allCourses || []).filter((c) => deptTermIds.includes(c.term_id));
        const deptSectionIds = deptSections.map((s) => s.id);

        setSections(deptSections);
        setCourses(deptCourses);
        setTeachers(t || []);

        // Filter assignments to department
        const deptAssignments = (a || []).filter((asn) =>
            deptSectionIds.includes(asn.section_id)
        );
        setAssignments(deptAssignments as (TeacherAssignment & { profile: Profile; section: Section; course: Course })[]);
        setLoading(false);
    };

    useEffect(() => { fetchData(); }, [profile]);

    const handleAssign = async (e: React.FormEvent) => {
        e.preventDefault();
        const { error } = await supabase.from("teacher_assignments").insert({
            user_id: teacherId,
            section_id: sectionId,
            course_id: courseId,
        });
        if (error) { showToast(error.message, "error"); return; }
        showToast("Teacher assigned!", "success");
        setModalOpen(false);
        fetchData();
    };

    const handleDelete = async (row: Record<string, unknown>) => {
        if (!confirm("Remove this assignment?")) return;
        const { error } = await supabase.from("teacher_assignments").delete().eq("id", row.id as string);
        if (error) { showToast(error.message, "error"); return; }
        showToast("Assignment removed!", "success");
        fetchData();
    };

    if (!profile) return null;
    if (profile.role !== "ADMIN") return <div className="text-red-400 text-center py-20">Access Denied</div>;

    return (
        <div className="animate-slide-up">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                        <Link2 className="text-cyan-400" size={26} /> Teacher Assignments
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Assign teachers to courses and sections</p>
                </div>
                <button onClick={() => { setTeacherId(teachers[0]?.id || ""); setSectionId(sections[0]?.id || ""); setCourseId(courses[0]?.id || ""); setModalOpen(true); }}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 text-white text-sm font-semibold hover:from-cyan-600 hover:to-cyan-700 transition-all shadow-lg shadow-cyan-500/20">
                    <Plus size={18} /> New Assignment
                </button>
            </div>
            <DataTable
                columns={[
                    { key: "profile", label: "Teacher", render: (row) => (row.profile as Profile)?.name || "—" },
                    { key: "course", label: "Course", render: (row) => { const c = row.course as Course; return c ? `${c.code} - ${c.name}` : "—"; } },
                    { key: "section", label: "Section", render: (row) => (row.section as Section)?.name || "—" },
                ]}
                data={assignments as unknown as Record<string, unknown>[]}
                onDelete={handleDelete}
                loading={loading}
                emptyMessage="No assignments yet."
            />
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Assign Teacher">
                <form onSubmit={handleAssign} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Teacher</label>
                        <select value={teacherId} onChange={(e) => setTeacherId(e.target.value)} required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/40 transition-all">
                            <option value="" className="bg-slate-900">Select teacher</option>
                            {teachers.map((t) => <option key={t.id} value={t.id} className="bg-slate-900">{t.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Course</label>
                        <select value={courseId} onChange={(e) => setCourseId(e.target.value)} required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/40 transition-all">
                            <option value="" className="bg-slate-900">Select course</option>
                            {courses.map((c) => <option key={c.id} value={c.id} className="bg-slate-900">{c.code} - {c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Section</label>
                        <select value={sectionId} onChange={(e) => setSectionId(e.target.value)} required
                            className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/40 transition-all">
                            <option value="" className="bg-slate-900">Select section</option>
                            {sections.map((s) => <option key={s.id} value={s.id} className="bg-slate-900">{s.name}</option>)}
                        </select>
                    </div>
                    <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 text-white font-semibold text-sm hover:from-cyan-600 hover:to-cyan-700 transition-all shadow-lg shadow-cyan-500/20">
                        Assign
                    </button>
                </form>
            </Modal>
        </div>
    );
}
