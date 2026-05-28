"use client";

import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { TaskStats } from "@/types";

interface TaskStatsBarProps {
  stats: TaskStats;
  loading: boolean;
}

export function TaskStatsBar({ stats, loading }: TaskStatsBarProps) {
  if (loading) {
    return null;
  }
  const items: { label: string; value: number; key: keyof TaskStats }[] = [
    { label: "Pending", value: stats.pending, key: "pending" },
    { label: "In progress", value: stats.inProgress, key: "inProgress" },
    { label: "Done", value: stats.completed, key: "completed" },
    { label: "Overdue", value: stats.overdue, key: "overdue" },
  ];
  return (
    <Paper
      elevation={0}
      className="border border-slate-200/90 bg-white/70 p-3 text-slate-900 dark:border-slate-800/90 dark:bg-slate-900/50 dark:text-slate-100"
    >
      <Stack
        direction="row"
        flexWrap="wrap"
        spacing={2}
        useFlexGap
        justifyContent={{ xs: "space-between", sm: "flex-start" }}
      >
        {items.map((item) => (
          <Stack key={item.key} spacing={0.25} className="min-w-[72px]">
            <Typography variant="caption" color="text.secondary" className="font-medium uppercase tracking-wide">
              {item.label}
            </Typography>
            <Typography variant="h6" className="font-semibold tabular-nums leading-none">
              {item.value}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
}
