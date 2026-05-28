import type { Task, TasksBackupV1 } from "@/types";
import { normalizeTask } from "@/utils/helpers";

export function serializeTasksBackup(tasks: readonly Task[]): string {
  const payload: TasksBackupV1 = {
    version: 1,
    exportedAt: new Date().toISOString(),
    tasks: tasks.map((t) => ({ ...t, subtasks: [...t.subtasks], tags: [...t.tags] })),
  };
  return `${JSON.stringify(payload, null, 2)}\n`;
}

export function parseTasksBackupJson(raw: string): Task[] {
  const data = JSON.parse(raw) as unknown;
  if (!data || typeof data !== "object") {
    throw new Error("Backup must be a JSON object.");
  }
  const rec = data as Partial<TasksBackupV1>;
  if (rec.version !== 1) {
    throw new Error("Unsupported backup version.");
  }
  if (!Array.isArray(rec.tasks)) {
    throw new Error("Backup is missing a tasks array.");
  }
  const tasks = rec.tasks
    .map((t) => normalizeTask(t))
    .filter((t): t is Task => t !== null);
  return tasks;
}
