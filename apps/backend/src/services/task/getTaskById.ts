import { fetchTaskWithRelations } from "./fetchTaskWithRelations.js";
import { type TaskWithRelations } from "./types.js";

export async function getTaskById(taskId: string): Promise<TaskWithRelations | null> {
  return fetchTaskWithRelations(taskId);
}
