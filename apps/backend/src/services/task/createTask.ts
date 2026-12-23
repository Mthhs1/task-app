import { db } from "../../db/client.js";
import { tasks } from "../../db/schema/index.js";
import { createTaskSchema, type CreateTaskInput } from "@meu-projeto/types";
import { mapDbTaskToSchema } from "./mapDbTaskToSchema.js";

export async function createTask(
  userId: string,
  data: CreateTaskInput & { orgId?: string | null }
) {
  const { orgId, ...taskData } = data;
  const validated = createTaskSchema.parse({ ...taskData, orgId: orgId ?? null });

  const [inserted] = await db
    .insert(tasks)
    .values({
      organizationId: orgId ?? null,
      userId: orgId ? null : userId,
      createdById: userId,
      title: validated.title,
      description: validated.description,
      priority: validated.priority,
      status: validated.status,
      dueDate: validated.dueDate,
      timeEstimateMinutes: validated.timeEstimateMinutes,
      assigneeId: validated.assigneeId,
      milestoneId: validated.milestoneId,
      parentId: validated.parentId,
      position: 0,
    })
    .returning();

  return mapDbTaskToSchema(inserted);
}
