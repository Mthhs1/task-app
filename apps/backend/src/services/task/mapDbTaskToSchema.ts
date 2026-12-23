import { tasks } from "../../db/schema/index.js";
import { type ITask } from "@meu-projeto/types";

export function mapDbTaskToSchema(row: typeof tasks.$inferSelect): ITask {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status as ITask["status"],
    priority: row.priority as ITask["priority"],
    dueDate: row.dueDate,
    timeEstimateMinutes: row.timeEstimateMinutes,
    completedAt: row.completedAt,
    assigneeId: row.assigneeId,
    milestoneId: row.milestoneId,
    parentId: row.parentId,
    orgId: row.organizationId,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
