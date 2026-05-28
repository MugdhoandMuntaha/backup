"use client";

import { useEffect, useMemo, useState } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Autocomplete from "@mui/material/Autocomplete";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Checkbox from "@mui/material/Checkbox";
import type { CreateTaskInput, Subtask, Task } from "@/types";
import { formatShortDate, newTaskId } from "@/utils/helpers";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddIcon from "@mui/icons-material/Add";

interface TaskFormProps {
  open: boolean;
  onClose: () => void;
  task: Task | null;
  onCreate: (input: CreateTaskInput) => void;
  onUpdate: (id: string, patch: Partial<CreateTaskInput>) => void;
}

function localDateKeyToIso(key: string): string | null {
  if (!key) {
    return null;
  }
  const [y, m, d] = key.split("-").map((n) => Number(n));
  if (!y || !m || !d) {
    return null;
  }
  return new Date(y, m - 1, d).toISOString();
}

const emptyForm = {
  title: "",
  description: "",
  dueDateKey: "",
  priority: "medium" as CreateTaskInput["priority"],
  status: "pending" as CreateTaskInput["status"],
  tags: [] as string[],
  subtasks: [] as Subtask[],
};

export function TaskForm({ open, onClose, task, onCreate, onUpdate }: TaskFormProps) {
  const mode = task ? "edit" : "create";
  const titleText = useMemo(
    () => (mode === "create" ? "New task" : "Edit task"),
    [mode]
  );

  const [title, setTitle] = useState(emptyForm.title);
  const [description, setDescription] = useState(emptyForm.description);
  const [dueDateKey, setDueDateKey] = useState(emptyForm.dueDateKey);
  const [priority, setPriority] = useState(emptyForm.priority);
  const [status, setStatus] = useState(emptyForm.status);
  const [tags, setTags] = useState<string[]>(emptyForm.tags);
  const [subtasks, setSubtasks] = useState<Subtask[]>(emptyForm.subtasks);

  useEffect(() => {
    if (!open) {
      return;
    }
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setDueDateKey(formatShortDate(task.dueDate));
      setPriority(task.priority);
      setStatus(task.status);
      setTags([...task.tags]);
      setSubtasks(task.subtasks.map((s) => ({ ...s })));
    } else {
      setTitle(emptyForm.title);
      setDescription(emptyForm.description);
      setDueDateKey(emptyForm.dueDateKey);
      setPriority(emptyForm.priority);
      setStatus(emptyForm.status);
      setTags(emptyForm.tags);
      setSubtasks(emptyForm.subtasks);
    }
  }, [open, task]);

  const addSubtaskRow = () => {
    setSubtasks((prev) => [...prev, { id: newTaskId(), title: "", done: false }]);
  };

  const removeSubtaskRow = (id: string) => {
    setSubtasks((prev) => prev.filter((s) => s.id !== id));
  };

  const patchSubtask = (id: string, patch: Partial<Pick<Subtask, "title" | "done">>) => {
    setSubtasks((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch, title: patch.title ?? s.title } : s))
    );
  };

  const handleSubmit = () => {
    const trimmed = title.trim();
    if (!trimmed) {
      return;
    }
    const dueIso = localDateKeyToIso(dueDateKey);
    const normalizedTags = tags.map((t) => t.trim()).filter(Boolean);
    const normalizedSubtasks = subtasks
      .map((s) => ({ ...s, title: s.title.trim() }))
      .filter((s) => s.title.length > 0);
    if (mode === "create") {
      onCreate({
        title: trimmed,
        description: description.trim(),
        dueDate: dueIso,
        priority,
        status,
        tags: normalizedTags,
        subtasks: normalizedSubtasks,
      });
    } else if (task) {
      onUpdate(task.id, {
        title: trimmed,
        description: description.trim(),
        dueDate: dueIso,
        priority,
        status,
        tags: normalizedTags,
        subtasks: normalizedSubtasks,
      });
    }
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      scroll="body"
      aria-labelledby="task-form-title"
    >
      <DialogTitle id="task-form-title">{titleText}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2} className="pt-1">
          <TextField
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            fullWidth
            autoFocus
          />
          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
            multiline
            minRows={3}
          />
          <Autocomplete
            multiple
            freeSolo
            options={[]}
            value={tags}
            onChange={(_, value) => setTags(value.map((v) => String(v).trim()).filter(Boolean))}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  variant="outlined"
                  label={option}
                  {...getTagProps({ index })}
                  key={`${option}-${index}`}
                />
              ))
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Tags"
                placeholder="Type a tag and press Enter"
              />
            )}
          />
          <TextField
            label="Due date"
            type="date"
            value={dueDateKey}
            onChange={(e) => setDueDateKey(e.target.value)}
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            select
            label="Priority"
            value={priority}
            onChange={(e) =>
              setPriority(e.target.value as CreateTaskInput["priority"])
            }
            fullWidth
          >
            <MenuItem value="low">Low</MenuItem>
            <MenuItem value="medium">Medium</MenuItem>
            <MenuItem value="high">High</MenuItem>
          </TextField>
          <TextField
            select
            label="Status"
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as CreateTaskInput["status"])
            }
            fullWidth
          >
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="in_progress">In progress</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
          </TextField>

          <Stack spacing={1}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography variant="subtitle2" color="text.secondary">
                Checklist (optional)
              </Typography>
              <Button startIcon={<AddIcon />} onClick={addSubtaskRow} size="small">
                Add item
              </Button>
            </Stack>
            {subtasks.map((s) => (
              <Stack key={s.id} direction="row" spacing={1} alignItems="center">
                <Checkbox
                  checked={s.done}
                  onChange={(e) => patchSubtask(s.id, { done: e.target.checked })}
                />
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Subtask title"
                  value={s.title}
                  onChange={(e) => patchSubtask(s.id, { title: e.target.value })}
                />
                <IconButton
                  aria-label="Remove subtask"
                  onClick={() => removeSubtaskRow(s.id)}
                  edge="end"
                >
                  <DeleteOutlineIcon />
                </IconButton>
              </Stack>
            ))}
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions className="px-3 pb-3">
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button onClick={handleSubmit} variant="contained" disabled={!title.trim()}>
          {mode === "create" ? "Create" : "Save"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
