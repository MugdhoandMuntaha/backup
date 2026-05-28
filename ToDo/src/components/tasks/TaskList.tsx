"use client";

import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Skeleton from "@mui/material/Skeleton";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import type { Subtask, Task } from "@/types";
import { TaskCard } from "@/components/tasks/TaskCard";
import { ListTodo } from "lucide-react";

interface TaskListProps {
  tasks: Task[];
  loading: boolean;
  emptyLabel: string;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onUpdateSubtasks: (taskId: string, subtasks: Subtask[]) => void;
}

function TaskListSkeleton() {
  return (
    <Grid container spacing={2}>
      {Array.from({ length: 6 }).map((_, i) => (
        <Grid item xs={12} md={6} lg={4} key={i}>
          <Card variant="outlined" className="overflow-hidden">
            <CardContent>
              <Skeleton variant="text" width="70%" height={28} />
              <Skeleton variant="text" width="100%" />
              <Skeleton variant="text" width="90%" />
              <Stack direction="row" spacing={1} className="mt-2">
                <Skeleton variant="rounded" width={72} height={28} />
                <Skeleton variant="rounded" width={88} height={28} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}

export function TaskList({
  tasks,
  loading,
  emptyLabel,
  onEdit,
  onDelete,
  onUpdateSubtasks,
}: TaskListProps) {
  if (loading) {
    return <TaskListSkeleton />;
  }
  if (tasks.length === 0) {
    return (
      <Stack
        alignItems="center"
        justifyContent="center"
        className="rounded-2xl border border-dashed border-slate-300/90 py-16 text-center dark:border-slate-700/90"
        spacing={1.5}
      >
        <ListTodo className="h-10 w-10 text-slate-400 dark:text-slate-500" aria-hidden />
        <Typography variant="subtitle1" color="text.secondary">
          {emptyLabel}
        </Typography>
      </Stack>
    );
  }
  return (
    <Grid container spacing={2}>
      {tasks.map((task) => (
        <Grid item xs={12} md={6} lg={4} key={task.id}>
          <TaskCard
            task={task}
            onEdit={onEdit}
            onDelete={onDelete}
            onUpdateSubtasks={onUpdateSubtasks}
          />
        </Grid>
      ))}
    </Grid>
  );
}
