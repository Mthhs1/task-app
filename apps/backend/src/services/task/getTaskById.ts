import { and, eq } from "drizzle-orm";
import { db } from "../../db/client.js";
import { member, tasks } from "../../db/schema/index.js";
import { fetchTaskWithRelations } from "./fetchTaskWithRelations.js";
import { type TaskWithRelations } from "./types.js";

export async function getTaskById(
  taskId: string,
  userId: string,
): Promise<TaskWithRelations | null> {
  const [ownership] = await db
    .select({
      id: tasks.id,
      userId: tasks.userId,
      organizationId: tasks.organizationId,
    })
    .from(tasks)
    .where(eq(tasks.id, taskId))
    .limit(1);

  if (!ownership) {
    return null;
  }

  if (ownership.organizationId) {
    const [membership] = await db
      .select({ id: member.id })
      .from(member)
      .where(
        and(
          eq(member.organizationId, ownership.organizationId),
          eq(member.userId, userId),
        ),
      )
      .limit(1);

    if (!membership) {
      return null;
    }
  } else if (ownership.userId !== userId) {
    return null;
  }

  return fetchTaskWithRelations(taskId);
}
