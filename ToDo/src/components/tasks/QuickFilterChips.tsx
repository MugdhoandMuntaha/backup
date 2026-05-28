"use client";

import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { TaskFilters } from "@/types";

interface QuickFilterChipsProps {
  filters: TaskFilters;
  onChange: (next: TaskFilters) => void;
}

export function QuickFilterChips({ filters, onChange }: QuickFilterChipsProps) {
  return (
    <Stack spacing={1}>
      <Typography variant="caption" color="text.secondary" className="font-medium uppercase tracking-wide">
        Quick filters
      </Typography>
      <Stack direction="row" flexWrap="wrap" gap={1} useFlexGap>
        <Chip
          label="Due today"
          color={filters.quickDue === "today" ? "primary" : "default"}
          variant={filters.quickDue === "today" ? "filled" : "outlined"}
          onClick={() =>
            onChange({
              ...filters,
              quickDue: filters.quickDue === "today" ? "any" : "today",
              dueDate: null,
            })
          }
        />
        <Chip
          label="Overdue"
          color={filters.quickDue === "overdue" ? "warning" : "default"}
          variant={filters.quickDue === "overdue" ? "filled" : "outlined"}
          onClick={() =>
            onChange({
              ...filters,
              quickDue: filters.quickDue === "overdue" ? "any" : "overdue",
              dueDate: null,
            })
          }
        />
        <Chip
          label="High priority"
          color={filters.priority === "high" ? "error" : "default"}
          variant={filters.priority === "high" ? "filled" : "outlined"}
          onClick={() =>
            onChange({
              ...filters,
              priority: filters.priority === "high" ? "all" : "high",
            })
          }
        />
        <Chip
          label="Clear quick filters"
          variant="outlined"
          disabled={filters.quickDue === "any" && filters.priority !== "high"}
          onClick={() =>
            onChange({
              ...filters,
              quickDue: "any",
              priority: filters.priority === "high" ? "all" : filters.priority,
            })
          }
        />
      </Stack>
    </Stack>
  );
}
