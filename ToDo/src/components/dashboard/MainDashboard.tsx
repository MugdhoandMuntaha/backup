"use client";

import { useRef, useState } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import type { BottomNavRoute, Subtask, Task, ThemePreference } from "@/types";
import { parseTasksBackupJson } from "@/utils/backup";
import {
  useCompletedTasks,
  useHomeTasks,
  useIsMobileNav,
  useTasks,
} from "@/hooks/useTasks";
import { TopAppBar } from "@/components/layout/TopAppBar";
import { BottomNav } from "@/components/layout/BottomNav";
import { DesktopTabs } from "@/components/layout/DesktopTabs";
import { FilterBar } from "@/components/tasks/FilterBar";
import { QuickFilterChips } from "@/components/tasks/QuickFilterChips";
import { TaskStatsBar } from "@/components/tasks/TaskStatsBar";
import { TaskList } from "@/components/tasks/TaskList";
import { TaskForm } from "@/components/tasks/TaskForm";
import { AppFab } from "@/components/ui/AppFab";

export function MainDashboard() {
  const mobile = useIsMobileNav();
  const [route, setRoute] = useState<BottomNavRoute>("home");
  const {
    tasksHydrated,
    settingsHydrated,
    filters,
    setFilters,
    addTask,
    updateTask,
    deleteTask,
    themePreference,
    setThemePreference,
    tasks,
    taskStats,
    allTags,
    exportTasksDownload,
    importTasksFromJson,
    pushSnackbar,
  } = useTasks();

  const homeTasks = useHomeTasks();
  const completedTasks = useCompletedTasks();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importDraft, setImportDraft] = useState<{ raw: string; count: number } | null>(null);

  const loading = !tasksHydrated || !settingsHydrated;

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditing(task);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
  };

  const handleTheme = (_: unknown, next: ThemePreference | null) => {
    if (next) {
      setThemePreference(next);
    }
  };

  const onImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) {
      return;
    }
    file
      .text()
      .then((text) => {
        try {
          const parsed = parseTasksBackupJson(text);
          setImportDraft({ raw: text, count: parsed.length });
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Invalid backup file";
          pushSnackbar({ message: msg, severity: "error" });
        }
      })
      .catch(() => {
        pushSnackbar({ message: "Could not read file", severity: "error" });
      });
  };

  const confirmImport = () => {
    if (importDraft) {
      importTasksFromJson(importDraft.raw);
    }
    setImportDraft(null);
  };

  const handleUpdateSubtasks = (taskId: string, subtasks: Subtask[]) => {
    updateTask(taskId, { subtasks }, { silent: true });
  };

  const mainBottomPadding = mobile ? "calc(88px + env(safe-area-inset-bottom, 0px))" : 3;

  return (
    <Box className="min-h-screen">
      <TopAppBar route={route} />
      {!mobile ? <DesktopTabs value={route} onChange={setRoute} /> : null}

      <Box
        component="main"
        sx={{
          px: { xs: 2, sm: 3 },
          py: 2,
          pb: mainBottomPadding,
          maxWidth: 1280,
          mx: "auto",
          width: "100%",
        }}
      >
        {route === "settings" ? (
          <Stack spacing={3} className="max-w-lg">
            <Typography variant="body1" color="text.secondary">
              Theme follows your choice and stays on this device. Tailwind and MUI stay in
              sync via the{" "}
              <code className="rounded bg-slate-200/80 px-1 py-0.5 text-sm text-slate-900 dark:bg-slate-800/80 dark:text-slate-100">
                dark
              </code>{" "}
              class on the document root.
            </Typography>
            <Stack spacing={1}>
              <Typography variant="subtitle2" color="text.secondary">
                Appearance
              </Typography>
              <ToggleButtonGroup
                exclusive
                fullWidth
                color="primary"
                value={themePreference}
                onChange={handleTheme}
                aria-label="Theme preference"
              >
                <ToggleButton value="system" aria-label="Use system theme">
                  System
                </ToggleButton>
                <ToggleButton value="light" aria-label="Light theme">
                  Light
                </ToggleButton>
                <ToggleButton value="dark" aria-label="Dark theme">
                  Dark
                </ToggleButton>
              </ToggleButtonGroup>
            </Stack>

            <Stack spacing={1.5}>
              <Typography variant="subtitle2" color="text.secondary">
                Data & backup
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Export a JSON backup for offline recovery, or import to replace all tasks on
                this device (useful when sideloading the Android build).
              </Typography>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} useFlexGap>
                <Button variant="contained" onClick={exportTasksDownload}>
                  Export backup
                </Button>
                <Button variant="outlined" onClick={() => fileInputRef.current?.click()}>
                  Import backup…
                </Button>
              </Stack>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={onImportFileChange}
              />
            </Stack>

            <Typography variant="caption" color="text.secondary">
              {tasks.length} task{tasks.length === 1 ? "" : "s"} stored locally
            </Typography>
          </Stack>
        ) : (
          <Stack spacing={2}>
            <TaskStatsBar stats={taskStats} loading={loading} />
            <QuickFilterChips filters={filters} onChange={setFilters} />
            <FilterBar filters={filters} onChange={setFilters} allTags={allTags} />
            {route === "home" ? (
              <TaskList
                tasks={homeTasks}
                loading={loading}
                emptyLabel="No active tasks yet. Tap + to add one."
                onEdit={openEdit}
                onDelete={deleteTask}
                onUpdateSubtasks={handleUpdateSubtasks}
              />
            ) : (
              <TaskList
                tasks={completedTasks}
                loading={loading}
                emptyLabel="No completed tasks match your filters."
                onEdit={openEdit}
                onDelete={deleteTask}
                onUpdateSubtasks={handleUpdateSubtasks}
              />
            )}
          </Stack>
        )}
      </Box>

      {mobile ? <BottomNav value={route} onChange={setRoute} /> : null}

      <AppFab
        onClick={openCreate}
        hidden={route === "settings"}
        bottomOffset={mobile ? 96 : 24}
      />

      <TaskForm
        open={formOpen}
        onClose={closeForm}
        task={editing}
        onCreate={addTask}
        onUpdate={(id, patch) => updateTask(id, patch)}
      />

      <Dialog open={Boolean(importDraft)} onClose={() => setImportDraft(null)} fullWidth maxWidth="xs">
        <DialogTitle>Replace all tasks?</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary">
            Importing will replace your current list with{" "}
            <strong>{importDraft?.count ?? 0}</strong> task
            {(importDraft?.count ?? 0) === 1 ? "" : "s"} from this file. This cannot be undone
            unless you exported a backup first.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setImportDraft(null)} color="inherit">
            Cancel
          </Button>
          <Button onClick={confirmImport} color="warning" variant="contained">
            Import & replace
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
