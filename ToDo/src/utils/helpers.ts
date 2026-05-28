import type {
  Subtask,
  Task,
  TaskFilters,
  TaskPriority,
  TaskStats,
  TaskStatus,
} from "@/types";

const PRIORITY_RANK: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

const STATUS_RANK: Record<TaskStatus, number> = {
  pending: 0,
  in_progress: 1,
  completed: 2,
};

const VALID_PRIORITIES = new Set<TaskPriority>(["low", "medium", "high"]);
const VALID_STATUSES = new Set<TaskStatus>(["pending", "in_progress", "completed"]);

export function normalizeSubtask(raw: unknown): Subtask | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }
  const s = raw as Partial<Subtask>;
  if (typeof s.id !== "string" || typeof s.title !== "string") {
    return null;
  }
  return {
    id: s.id,
    title: s.title.trim(),
    done: Boolean(s.done),
  };
}

export function normalizeTask(raw: unknown): Task | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }
  const t = raw as Partial<Task>;
  if (typeof t.id !== "string" || typeof t.title !== "string") {
    return null;
  }
  const priority: TaskPriority =
    t.priority && VALID_PRIORITIES.has(t.priority) ? t.priority : "medium";
  const status: TaskStatus =
    t.status && VALID_STATUSES.has(t.status) ? t.status : "pending";
  const tags = Array.isArray(t.tags)
    ? t.tags
        .filter((x): x is string => typeof x === "string")
        .map((x) => x.trim())
        .filter(Boolean)
    : [];
  const subtasks = Array.isArray(t.subtasks)
    ? t.subtasks.map(normalizeSubtask).filter((s): s is Subtask => s !== null)
    : [];
  const stamp = nowIso();
  return {
    id: t.id,
    title: t.title.trim(),
    description: typeof t.description === "string" ? t.description.trim() : "",
    dueDate: typeof t.dueDate === "string" || t.dueDate === null ? t.dueDate : null,
    priority,
    status,
    tags,
    subtasks,
    createdAt: typeof t.createdAt === "string" ? t.createdAt : stamp,
    updatedAt: typeof t.updatedAt === "string" ? t.updatedAt : stamp,
  };
}

export function deserializeTasksFromStorage(raw: string): Task[] {
  try {
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) {
      return [];
    }
    return data.map(normalizeTask).filter((t): t is Task => t !== null);
  } catch {
    return [];
  }
}

export function formatDueDateLabel(iso: string | null, locale?: string): string {
  if (!iso) {
    return "No due date";
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return "Invalid date";
  }
  return new Intl.DateTimeFormat(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

export function formatShortDate(iso: string | null): string {
  if (!iso) {
    return "";
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return "";
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Calendar day key in local timezone `YYYY-MM-DD` */
export function toLocalDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseLocalDateKey(key: string): Date | null {
  const [y, m, d] = key.split("-").map((n) => Number(n));
  if (!y || !m || !d) {
    return null;
  }
  const date = new Date(y, m - 1, d);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function taskDueDateKey(task: Task): string | null {
  if (!task.dueDate) {
    return null;
  }
  const d = new Date(task.dueDate);
  if (Number.isNaN(d.getTime())) {
    return null;
  }
  return toLocalDateKey(d);
}

export function isTaskOverdue(task: Task, now: Date = new Date()): boolean {
  if (task.status === "completed") {
    return false;
  }
  const key = taskDueDateKey(task);
  if (!key) {
    return false;
  }
  const today = toLocalDateKey(now);
  return key < today;
}

export function computeTaskStats(tasks: readonly Task[]): TaskStats {
  let pending = 0;
  let inProgress = 0;
  let completed = 0;
  let overdue = 0;
  const now = new Date();
  for (const t of tasks) {
    if (t.status === "pending") {
      pending += 1;
    } else if (t.status === "in_progress") {
      inProgress += 1;
    } else if (t.status === "completed") {
      completed += 1;
    }
    if (isTaskOverdue(t, now)) {
      overdue += 1;
    }
  }
  return { pending, inProgress, completed, overdue };
}

/** Distinct tags for filter dropdowns (stable, case-insensitive unique) */
export function collectAllTags(tasks: readonly Task[]): string[] {
  const seen = new Map<string, string>();
  for (const task of tasks) {
    for (const tag of task.tags) {
      const key = tag.toLowerCase();
      if (!seen.has(key)) {
        seen.set(key, tag);
      }
    }
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
}

export function subtaskProgress(task: Task): { done: number; total: number } {
  const total = task.subtasks.length;
  const done = task.subtasks.filter((s) => s.done).length;
  return { done, total };
}

export function sortTasks(tasks: readonly Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const ad = a.dueDate ? new Date(a.dueDate).getTime() : Number.POSITIVE_INFINITY;
    const bd = b.dueDate ? new Date(b.dueDate).getTime() : Number.POSITIVE_INFINITY;
    if (ad !== bd) {
      return ad - bd;
    }
    const pr = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    if (pr !== 0) {
      return pr;
    }
    return STATUS_RANK[a.status] - STATUS_RANK[b.status];
  });
}

function matchesSearch(task: Task, q: string): boolean {
  const s = q.trim().toLowerCase();
  if (!s) {
    return true;
  }
  if (task.title.toLowerCase().includes(s) || task.description.toLowerCase().includes(s)) {
    return true;
  }
  return task.tags.some((tag) => tag.toLowerCase().includes(s));
}

function matchesQuickDue(task: Task, quickDue: TaskFilters["quickDue"], now: Date): boolean {
  if (quickDue === "any") {
    return true;
  }
  const todayKey = toLocalDateKey(now);
  const dueKey = taskDueDateKey(task);
  if (quickDue === "today") {
    return dueKey === todayKey;
  }
  if (quickDue === "overdue") {
    return isTaskOverdue(task, now);
  }
  return true;
}

function matchesTag(task: Task, tag: TaskFilters["tag"]): boolean {
  if (tag === "all") {
    return true;
  }
  const want = tag.toLowerCase();
  return task.tags.some((t) => t.toLowerCase() === want);
}

export function filterTasks(
  tasks: readonly Task[],
  filters: TaskFilters,
  options?: { completedOnly?: boolean; hideCompleted?: boolean },
  now: Date = new Date()
): Task[] {
  return tasks.filter((task) => {
    if (options?.completedOnly && task.status !== "completed") {
      return false;
    }
    if (options?.hideCompleted && task.status === "completed") {
      return false;
    }
    if (filters.status !== "all" && task.status !== filters.status) {
      return false;
    }
    if (filters.priority !== "all" && task.priority !== filters.priority) {
      return false;
    }
    if (filters.dueDate) {
      const key = taskDueDateKey(task);
      if (key !== filters.dueDate) {
        return false;
      }
    }
    if (!matchesTag(task, filters.tag)) {
      return false;
    }
    if (!matchesQuickDue(task, filters.quickDue, now)) {
      return false;
    }
    if (!matchesSearch(task, filters.search)) {
      return false;
    }
    return true;
  });
}

export function newTaskId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}
