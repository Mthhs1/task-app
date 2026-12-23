import { type ITask } from "@meu-projeto/types";

export interface TaskWithRelations extends ITask {
  subtasks: TaskWithRelations[];
  tags: { id: string; name: string; color: string }[];
  timeEntriesCount: number;
  commentsCount: number;
}

export interface ListTasksResult {
  tasks: TaskWithRelations[];
  total: number;
}
