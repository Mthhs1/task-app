import { eq, and } from "drizzle-orm";
import { db } from "../../db/client.js";
import { tasks } from "../../db/schema/index.js";
import { updateTaskSchema, type UpdateTaskInput } from "@meu-projeto/types";
import { mapDbTaskToSchema } from "./mapDbTaskToSchema.js";

export async function updateTask(
  taskId: string,
  orgId: string | null,
  userId: string | null,
  data: UpdateTaskInput
) {
  const validated = updateTaskSchema.parse({ ...data, id: taskId });

  const whereClause: any[] = [eq(tasks.id, taskId)];
  if (orgId) {
    whereClause.push(eq(tasks.organizationId, orgId));
  } else if (userId) {
    whereClause.push(eq(tasks.userId, userId));
  }

  const existing = await db.query.tasks.findFirst({
    where: and(...whereClause),
  });

  if (!existing) {
    throw new Error("Task not found");
  }

  const updateData: Partial<typeof tasks.$inferInsert> = {};
  if (validated.title !== undefined) updateData.title = validated.title;
  if (validated.description !== undefined) updateData.description = validated.description;
  if (validated.status !== undefined) updateData.status = validated.status;
  if (validated.priority !== undefined) updateData.priority = validated.priority;
  if (validated.dueDate !== undefined) updateData.dueDate = validated.dueDate;
  if (validated.timeEstimateMinutes !== undefined) updateData.timeEstimateMinutes = validated.timeEstimateMinutes;
  if (validated.assigneeId !== undefined) updateData.assigneeId = validated.assigneeId;
  if (validated.milestoneId !== undefined) updateData.milestoneId = validated.milestoneId;
  if (validated.parentId !== undefined) updateData.parentId = validated.parentId;

  if (validated.status === "done" && !existing.completedAt) {
    updateData.completedAt = new Date();
  } else if (validated.status !== undefined && validated.status !== "done") {
    updateData.completedAt = null;
  }

  const [updated] = await db
    .update(tasks)
    .set({ ...updateData, updatedAt: new Date() })
    .where(and(...whereClause))
    .returning();

  return mapDbTaskToSchema(updated);
}
