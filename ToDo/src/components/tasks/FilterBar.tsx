"use client";

import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import type { TaskFilters, TaskPriority, TaskStatus } from "@/types";

interface FilterBarProps {
  filters: TaskFilters;
  onChange: (next: TaskFilters) => void;
  allTags: string[];
}

const STATUS_OPTIONS: { value: TaskFilters["status"]; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
];

const PRIORITY_OPTIONS: { value: TaskFilters["priority"]; label: string }[] = [
  { value: "all", label: "All priorities" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

export function FilterBar({ filters, onChange, allTags }: FilterBarProps) {
  return (
    <Paper
      elevation={0}
      className="border border-slate-200/90 bg-white/60 p-3 text-slate-900 dark:border-slate-800/90 dark:bg-slate-900/40 dark:text-slate-100 md:p-4"
    >
      <Stack spacing={2}>
        <TextField
          label="Search"
          placeholder="Title, description, or tag"
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          size="small"
          fullWidth
          inputProps={{ "aria-label": "Search tasks" }}
        />
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          useFlexGap
        >
          <TextField
            select
            label="Status"
            value={filters.status}
            onChange={(e) =>
              onChange({
                ...filters,
                status: e.target.value as TaskStatus | "all",
              })
            }
            size="small"
            fullWidth
          >
            {STATUS_OPTIONS.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Priority"
            value={filters.priority}
            onChange={(e) =>
              onChange({
                ...filters,
                priority: e.target.value as TaskPriority | "all",
              })
            }
            size="small"
            fullWidth
          >
            {PRIORITY_OPTIONS.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Tag"
            value={filters.tag}
            onChange={(e) =>
              onChange({
                ...filters,
                tag: e.target.value as TaskFilters["tag"],
              })
            }
            size="small"
            fullWidth
          >
            <MenuItem value="all">All tags</MenuItem>
            {allTags.map((tag) => (
              <MenuItem key={tag} value={tag.toLowerCase()}>
                {tag}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Due date"
            type="date"
            size="small"
            fullWidth
            InputLabelProps={{ shrink: true }}
            value={filters.dueDate ?? ""}
            onChange={(e) => {
              const v = e.target.value;
              onChange({
                ...filters,
                dueDate: v || null,
                quickDue: v ? "any" : filters.quickDue,
              });
            }}
          />
        </Stack>
      </Stack>
    </Paper>
  );
}
