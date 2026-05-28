/** Priority levels for task sorting and filtering */
export type TaskPriority = "low" | "medium" | "high";

/** Lifecycle status of a task */
export type TaskStatus = "pending" | "in_progress" | "completed";

/** Checklist item belonging to a task */
export interface Subtask {
  readonly id: string;
  title: string;
  done: boolean;
}

/** Single to-do item persisted locally and shown in lists */
export interface Task {
  readonly id: string;
  title: string;
  description: string;
  /** ISO 8601 date string (UTC or offset) — use for LocalStorage JSON */
  dueDate: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  /** Normalized lowercase-ish labels; stored trimmed */
  tags: string[];
  subtasks: Subtask[];
  /** ISO 8601 — when the task row was created */
  createdAt: string;
  /** ISO 8601 — last mutation time */
  updatedAt: string;
}

/** Fields required when creating a task from the form */
export type CreateTaskInput = Pick<
  Task,
  | "title"
  | "description"
  | "dueDate"
  | "priority"
  | "status"
  | "tags"
  | "subtasks"
>;

/** MUI + Tailwind color mode (root layout / ThemeProvider) */
export type ThemeMode = "light" | "dark";

/** System preference before user overrides */
export type ThemePreference = ThemeMode | "system";

/** Resolved mode actually applied to the UI */
export type ResolvedThemeMode = ThemeMode;

/** Optional persisted UI settings (e.g. settings screen) */
export interface AppSettings {
  themePreference: ThemePreference;
}

/** Quick due-date focus for chip filters */
export type QuickDueFilter = "any" | "today" | "overdue";

/** Filter bar state — all optional means “no filter” for that axis */
export interface TaskFilters {
  status: TaskStatus | "all";
  priority: TaskPriority | "all";
  /** Local calendar day key `YYYY-MM-DD`, or null for any due date */
  dueDate: string | null;
  /** Case-insensitive substring on title + description */
  search: string;
  /** Tag slug to match, or all */
  tag: string | "all";
  quickDue: QuickDueFilter;
}

/** JSON backup written from Settings (offline / Capacitor friendly) */
export interface TasksBackupV1 {
  version: 1;
  exportedAt: string;
  tasks: Task[];
}

/** Rolled-up counts for dashboard chips */
export interface TaskStats {
  pending: number;
  inProgress: number;
  completed: number;
  overdue: number;
}

/** Snackbar queue item for global feedback */
export type SnackbarSeverity = "success" | "info" | "warning" | "error";

export interface SnackbarMessage {
  readonly id: string;
  message: string;
  severity: SnackbarSeverity;
}

/** Primary mobile bottom navigation routes */
export type BottomNavRoute = "home" | "completed" | "settings";
