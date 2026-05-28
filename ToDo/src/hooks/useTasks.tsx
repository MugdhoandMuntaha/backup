"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import type {
  AppSettings,
  CreateTaskInput,
  ResolvedThemeMode,
  SnackbarMessage,
  SnackbarSeverity,
  Task,
  TaskFilters,
  TaskStats,
  ThemePreference,
} from "@/types";
import { parseTasksBackupJson, serializeTasksBackup } from "@/utils/backup";
import {
  collectAllTags,
  computeTaskStats,
  deserializeTasksFromStorage,
  filterTasks,
  newTaskId,
  nowIso,
  sortTasks,
  toLocalDateKey,
} from "@/utils/helpers";
import { useLocalStorage } from "@/hooks/useLocalStorage";

const TASKS_KEY = "advanced-todo:tasks:v2";
const SETTINGS_KEY = "advanced-todo:settings:v1";

const DEFAULT_SETTINGS: AppSettings = { themePreference: "system" };

const DEFAULT_FILTERS: TaskFilters = {
  status: "all",
  priority: "all",
  dueDate: null,
  search: "",
  tag: "all",
  quickDue: "any",
};

export type UpdateTaskPatch = Partial<
  Omit<Task, "id" | "createdAt"> & { updatedAt?: string }
>;

interface TasksContextValue {
  tasks: Task[];
  tasksHydrated: boolean;
  settingsHydrated: boolean;
  filters: TaskFilters;
  setFilters: React.Dispatch<React.SetStateAction<TaskFilters>>;
  sortedTasks: Task[];
  taskStats: TaskStats;
  allTags: string[];
  addTask: (input: CreateTaskInput) => void;
  updateTask: (id: string, patch: UpdateTaskPatch, options?: { silent?: boolean }) => void;
  deleteTask: (id: string) => void;
  exportTasksDownload: () => void;
  importTasksFromJson: (raw: string) => void;
  themePreference: ThemePreference;
  setThemePreference: (preference: ThemePreference) => void;
  resolvedMode: ResolvedThemeMode;
  snackbarOpen: boolean;
  snackbarMessage: string;
  snackbarSeverity: SnackbarSeverity;
  closeSnackbar: () => void;
  pushSnackbar: (payload: Omit<SnackbarMessage, "id">) => void;
}

const TasksContext = createContext<TasksContextValue | null>(null);

function resolveMode(
  preference: ThemePreference,
  systemDark: boolean
): ResolvedThemeMode {
  if (preference === "system") {
    return systemDark ? "dark" : "light";
  }
  return preference;
}

export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks, , tasksHydrated] = useLocalStorage<Task[]>(TASKS_KEY, [], {
    deserialize: deserializeTasksFromStorage,
  });
  const [settings, setSettings, , settingsHydrated] = useLocalStorage<AppSettings>(
    SETTINGS_KEY,
    DEFAULT_SETTINGS
  );

  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);

  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)", { noSsr: true });
  const resolvedMode = useMemo(
    () => resolveMode(settings.themePreference, prefersDark),
    [settings.themePreference, prefersDark]
  );

  useEffect(() => {
    const root = document.documentElement;
    if (resolvedMode === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [resolvedMode]);

  const snackQueueRef = useRef<SnackbarMessage[]>([]);
  const [snackActive, setSnackActive] = useState<SnackbarMessage | null>(null);

  const pushSnackbar = useCallback((payload: Omit<SnackbarMessage, "id">) => {
    const item: SnackbarMessage = { ...payload, id: newTaskId() };
    setSnackActive((current) => {
      if (!current) {
        return item;
      }
      snackQueueRef.current.push(item);
      return current;
    });
  }, []);

  const closeSnackbar = useCallback(() => {
    setSnackActive(() => snackQueueRef.current.shift() ?? null);
  }, []);

  const setThemePreference = useCallback((preference: ThemePreference) => {
    setSettings((s) => ({ ...s, themePreference: preference }));
  }, [setSettings]);

  const taskStats = useMemo(() => computeTaskStats(tasks), [tasks]);
  const allTags = useMemo(() => collectAllTags(tasks), [tasks]);

  const addTask = useCallback(
    (input: CreateTaskInput) => {
      const stamp = nowIso();
      const task: Task = {
        id: newTaskId(),
        title: input.title.trim(),
        description: input.description.trim(),
        dueDate: input.dueDate,
        priority: input.priority,
        status: input.status,
        tags: input.tags.map((t) => t.trim()).filter(Boolean),
        subtasks: input.subtasks
          .map((s) => ({
            id: s.id,
            title: s.title.trim(),
            done: s.done,
          }))
          .filter((s) => s.title.length > 0),
        createdAt: stamp,
        updatedAt: stamp,
      };
      setTasks((prev) => [task, ...prev]);
      pushSnackbar({ message: "Task created", severity: "success" });
    },
    [pushSnackbar, setTasks]
  );

  const updateTask = useCallback(
    (id: string, patch: UpdateTaskPatch, options?: { silent?: boolean }) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                ...patch,
                title: patch.title !== undefined ? patch.title.trim() : t.title,
                description:
                  patch.description !== undefined
                    ? patch.description.trim()
                    : t.description,
                tags:
                  patch.tags !== undefined
                    ? patch.tags.map((x) => x.trim()).filter(Boolean)
                    : t.tags,
                subtasks:
                  patch.subtasks !== undefined
                    ? patch.subtasks
                        .map((s) => ({
                          id: s.id,
                          title: s.title.trim(),
                          done: s.done,
                        }))
                        .filter((s) => s.title.length > 0)
                    : t.subtasks,
                updatedAt: nowIso(),
              }
            : t
        )
      );
      if (!options?.silent) {
        pushSnackbar({ message: "Task updated", severity: "success" });
      }
    },
    [pushSnackbar, setTasks]
  );

  const deleteTask = useCallback(
    (id: string) => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
      pushSnackbar({ message: "Task deleted", severity: "success" });
    },
    [pushSnackbar, setTasks]
  );

  const exportTasksDownload = useCallback(() => {
    const json = serializeTasksBackup(tasks);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `advanced-todo-backup-${toLocalDateKey(new Date())}.json`;
    a.rel = "noopener";
    a.click();
    URL.revokeObjectURL(url);
    pushSnackbar({ message: "Backup downloaded", severity: "success" });
  }, [pushSnackbar, tasks]);

  const importTasksFromJson = useCallback(
    (raw: string) => {
      try {
        const parsed = parseTasksBackupJson(raw);
        setTasks(parsed);
        pushSnackbar({ message: `Imported ${parsed.length} tasks`, severity: "success" });
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Invalid backup file";
        pushSnackbar({ message: msg, severity: "error" });
      }
    },
    [pushSnackbar, setTasks]
  );

  const migratedLegacyRef = useRef(false);
  useEffect(() => {
    if (!tasksHydrated || migratedLegacyRef.current) {
      return;
    }
    migratedLegacyRef.current = true;
    if (tasks.length > 0) {
      return;
    }
    try {
      const legacy = window.localStorage.getItem("advanced-todo:tasks:v1");
      if (!legacy) {
        return;
      }
      const parsed = deserializeTasksFromStorage(legacy);
      if (parsed.length > 0) {
        setTasks(parsed);
        pushSnackbar({ message: "Migrated tasks from previous storage format", severity: "info" });
      }
    } catch {
      /* ignore */
    }
  }, [tasksHydrated, tasks.length, setTasks, pushSnackbar]);

  const value = useMemo<TasksContextValue>(
    () => ({
      tasks,
      tasksHydrated,
      settingsHydrated,
      filters,
      setFilters,
      sortedTasks: sortTasks(tasks),
      taskStats,
      allTags,
      addTask,
      updateTask,
      deleteTask,
      exportTasksDownload,
      importTasksFromJson,
      themePreference: settings.themePreference,
      setThemePreference,
      resolvedMode,
      snackbarOpen: Boolean(snackActive),
      snackbarMessage: snackActive?.message ?? "",
      snackbarSeverity: snackActive?.severity ?? "info",
      closeSnackbar,
      pushSnackbar,
    }),
    [
      tasks,
      tasksHydrated,
      settingsHydrated,
      filters,
      taskStats,
      allTags,
      addTask,
      updateTask,
      deleteTask,
      exportTasksDownload,
      importTasksFromJson,
      settings.themePreference,
      setThemePreference,
      resolvedMode,
      snackActive,
      closeSnackbar,
      pushSnackbar,
    ]
  );

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export function useTasks(): TasksContextValue {
  const ctx = useContext(TasksContext);
  if (!ctx) {
    throw new Error("useTasks must be used within TasksProvider");
  }
  return ctx;
}

/** Home tab: active work; completed tasks hidden unless filters ask for them */
export function useHomeTasks(): Task[] {
  const { sortedTasks, filters, tasksHydrated } = useTasks();
  return useMemo(() => {
    if (!tasksHydrated) {
      return [];
    }
    return sortTasks(
      filterTasks(sortedTasks, filters, { hideCompleted: filters.status === "all" })
    );
  }, [sortedTasks, filters, tasksHydrated]);
}

/** Completed tab */
export function useCompletedTasks(): Task[] {
  const { sortedTasks, filters, tasksHydrated } = useTasks();
  return useMemo(() => {
    if (!tasksHydrated) {
      return [];
    }
    return sortTasks(filterTasks(sortedTasks, filters, { completedOnly: true }));
  }, [sortedTasks, filters, tasksHydrated]);
}

/** For responsive layout: matches MUI `md` breakpoint */
export function useIsMobileNav(): boolean {
  const theme = useTheme();
  return useMediaQuery(theme.breakpoints.down("md"));
}
