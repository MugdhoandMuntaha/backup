"use client";

import React from "react";
import { Loader2 } from "lucide-react";

interface DataTableProps {
    columns: { key: string; label: string; render?: (row: Record<string, unknown>) => React.ReactNode }[];
    data: Record<string, unknown>[];
    onEdit?: (row: Record<string, unknown>) => void;
    onDelete?: (row: Record<string, unknown>) => void;
    loading?: boolean;
    emptyMessage?: string;
}

export default function DataTable({
    columns,
    data,
    onEdit,
    onDelete,
    loading = false,
    emptyMessage = "No data found",
}: DataTableProps) {
    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
            </div>
        );
    }

    if (data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                <p className="text-sm">{emptyMessage}</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto rounded-xl border border-white/[0.06]">
            <table className="w-full">
                <thead>
                    <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                        {columns.map((col) => (
                            <th
                                key={col.key}
                                className="px-5 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider"
                            >
                                {col.label}
                            </th>
                        ))}
                        {(onEdit || onDelete) && (
                            <th className="px-5 py-3 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                Actions
                            </th>
                        )}
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                    {data.map((row, idx) => (
                        <tr
                            key={(row.id as string) || idx}
                            className="hover:bg-white/[0.02] transition-colors duration-150"
                        >
                            {columns.map((col) => (
                                <td key={col.key} className="px-5 py-3.5 text-sm text-slate-300">
                                    {col.render ? col.render(row) : (row[col.key] as string)}
                                </td>
                            ))}
                            {(onEdit || onDelete) && (
                                <td className="px-5 py-3.5 text-right space-x-2">
                                    {onEdit && (
                                        <button
                                            onClick={() => onEdit(row)}
                                            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 border border-blue-500/20 transition-colors"
                                        >
                                            Edit
                                        </button>
                                    )}
                                    {onDelete && (
                                        <button
                                            onClick={() => onDelete(row)}
                                            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-colors"
                                        >
                                            Delete
                                        </button>
                                    )}
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
