"use client";

import { useCallback, useRef, useState } from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Box from "@mui/material/Box";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import type { Subtask, Task } from "@/types";
import { formatDueDateLabel, isTaskOverdue, subtaskProgress } from "@/utils/helpers";

const PRIORITY_COLOR: Record<Task["priority"], "default" | "primary" | "warning" | "error"> = {
  low: "default",
  medium: "primary",
  high: "error",
};

const STATUS_COLOR: Record<
  Task["status"],
  "default" | "info" | "success" | "warning"
> = {
  pending: "default",
  in_progress: "warning",
  completed: "success",
};

const DRAG_CAP = 120;
const DELETE_THRESHOLD = 72;

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onUpdateSubtasks: (taskId: string, subtasks: Subtask[]) => void;
}

export function TaskCard({ task, onEdit, onDelete, onUpdateSubtasks }: TaskCardProps) {
  const theme = useTheme();
  const enableSwipe = useMediaQuery(theme.breakpoints.down("md"));
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const menuOpen = Boolean(anchor);
  const overdue = isTaskOverdue(task);

  const [offset, setOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const offsetRef = useRef(0);
  const startX = useRef(0);
  const dragging = useRef(false);

  const closeMenu = () => setAnchor(null);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (!enableSwipe) {
        return;
      }
      setIsDragging(true);
      dragging.current = true;
      startX.current = e.touches[0].clientX;
    },
    [enableSwipe]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!enableSwipe || !dragging.current) {
        return;
      }
      const x = e.touches[0].clientX;
      const dx = x - startX.current;
      const next = Math.max(-DRAG_CAP, Math.min(0, dx));
      offsetRef.current = next;
      setOffset(next);
    },
    [enableSwipe]
  );

  const endDrag = useCallback(() => {
    if (!enableSwipe) {
      return;
    }
    dragging.current = false;
    setIsDragging(false);
    const finalOffset = offsetRef.current;
    offsetRef.current = 0;
    setOffset(0);
    if (finalOffset < -DELETE_THRESHOLD) {
      onDelete(task.id);
    }
  }, [enableSwipe, onDelete, task.id]);

  const { done: doneSub, total: totalSub } = subtaskProgress(task);

  const toggleSubtask = (subId: string) => {
    const next = task.subtasks.map((s) =>
      s.id === subId ? { ...s, done: !s.done } : s
    );
    onUpdateSubtasks(task.id, next);
  };

  return (
    <Box className="relative overflow-hidden rounded-xl">
      <Box
        className="absolute inset-0 flex items-stretch justify-end"
        sx={{ bgcolor: "error.main" }}
        aria-hidden
      >
        <Stack
          direction="row"
          alignItems="center"
          className="px-4 text-white"
          spacing={1}
        >
          <DeleteOutlineRoundedIcon fontSize="small" />
          <Typography variant="caption" className="font-medium uppercase tracking-wide">
            Delete
          </Typography>
        </Stack>
      </Box>
      <Card
        elevation={1}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={endDrag}
        onTouchCancel={endDrag}
        sx={{
          transform: enableSwipe ? `translateX(${offset}px)` : undefined,
          transition: isDragging ? "none" : "transform 0.2s ease-out",
          touchAction: enableSwipe ? "pan-y" : "auto",
          borderLeft: overdue ? `4px solid ${theme.palette.warning.main}` : undefined,
        }}
        className="border border-slate-200/80 text-slate-900 dark:border-slate-800/80 dark:text-slate-100"
      >
        <CardContent className="pb-3 pt-3">
          <Stack spacing={1.25}>
            <Stack direction="row" alignItems="flex-start" spacing={1}>
              <Typography variant="subtitle1" className="flex-1 font-semibold leading-snug">
                {task.title || "Untitled task"}
              </Typography>
              <IconButton
                size="small"
                aria-label="Task actions"
                onClick={(e) => setAnchor(e.currentTarget)}
              >
                <MoreVertIcon fontSize="small" />
              </IconButton>
            </Stack>
            {task.description ? (
              <Typography variant="body2" color="text.secondary" className="line-clamp-3">
                {task.description}
              </Typography>
            ) : null}
            {task.tags.length > 0 ? (
              <Stack direction="row" flexWrap="wrap" gap={0.5} useFlexGap>
                {task.tags.map((tag) => (
                  <Chip key={tag} size="small" variant="outlined" label={tag} />
                ))}
              </Stack>
            ) : null}
            <Stack direction="row" flexWrap="wrap" gap={0.75} useFlexGap>
              <Chip
                size="small"
                label={task.priority}
                color={PRIORITY_COLOR[task.priority]}
                variant={task.priority === "low" ? "outlined" : "filled"}
              />
              <Chip size="small" label={task.status.replace("_", " ")} color={STATUS_COLOR[task.status]} />
              <Chip
                size="small"
                variant="outlined"
                label={formatDueDateLabel(task.dueDate)}
                color={overdue ? "warning" : "default"}
              />
              {totalSub > 0 ? (
                <Chip
                  size="small"
                  variant="outlined"
                  label={`Checklist ${doneSub}/${totalSub}`}
                  color={doneSub === totalSub ? "success" : "default"}
                />
              ) : null}
            </Stack>
            {totalSub > 0 ? (
              <Stack spacing={0.25} className="pt-1">
                {task.subtasks.slice(0, 5).map((s) => (
                  <FormControlLabel
                    key={s.id}
                    sx={{ ml: 0, alignItems: "flex-start", mr: 0 }}
                    control={
                      <Checkbox
                        size="small"
                        checked={s.done}
                        onChange={() => toggleSubtask(s.id)}
                        sx={{ py: 0.5 }}
                      />
                    }
                    label={
                      <Typography
                        variant="body2"
                        className={s.done ? "text-slate-500 line-through dark:text-slate-400" : ""}
                      >
                        {s.title}
                      </Typography>
                    }
                  />
                ))}
                {task.subtasks.length > 5 ? (
                  <Typography variant="caption" color="text.secondary">
                    +{task.subtasks.length - 5} more in edit…
                  </Typography>
                ) : null}
              </Stack>
            ) : null}
          </Stack>
        </CardContent>
      </Card>
      <Menu anchorEl={anchor} open={menuOpen} onClose={closeMenu}>
        <MenuItem
          onClick={() => {
            closeMenu();
            onEdit(task);
          }}
        >
          <EditRoundedIcon fontSize="small" className="mr-2 opacity-80" />
          Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            closeMenu();
            onDelete(task.id);
          }}
          sx={{ color: "error.main" }}
        >
          <DeleteOutlineRoundedIcon fontSize="small" className="mr-2 opacity-80" />
          Delete
        </MenuItem>
      </Menu>
    </Box>
  );
}
