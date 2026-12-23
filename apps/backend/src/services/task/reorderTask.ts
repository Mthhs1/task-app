import { eq, and, asc, isNull } from "drizzle-orm";
import { db } from "../../db/client.js";
import { tasks } from "../../db/schema/index.js";
import { taskReorderSchema, type TaskReorderInput } from "@meu-projeto/types";
import { mapDbTaskToSchema } from "./mapDbTaskToSchema.js";

export async function reorderTask(
  taskId: string,
  orgId: string | null,
  userId: string | null,
  data: TaskReorderInput
) {
  const validated = taskReorderSchema.parse({ ...data, taskId });

  const whereClause: any[] = [eq(tasks.id, validated.taskId)];
  if (orgId) {
    whereClause.push(eq(tasks.organizationId, orgId));
  } else if (userId) {
    whereClause.push(eq(tasks.userId, userId));
  }

  const task = await db.query.tasks.findFirst({
    where: and(...whereClause),
  });

  if (!task) {
    throw new Error("Task not found");
  }

  const scopeClause: any[] = [isNull(tasks.parentId), eq(tasks.status, task.status)];
  if (orgId) {
    scopeClause.push(eq(tasks.organizationId, orgId));
  } else if (userId) {
    scopeClause.push(eq(tasks.userId, userId));
  }

  const allTasksInScope = await db.query.tasks.findMany({
    where: and(...scopeClause),
    orderBy: [asc(tasks.position)],
  });

  const taskIds = allTasksInScope.map((t) => t.id);
  const currentIndex = taskIds.indexOf(validated.taskId);
  if (currentIndex === -1) return mapDbTaskToSchema(task);

  taskIds.splice(currentIndex, 1);

  let insertIndex = 0;
  if (validated.afterTaskId === null) {
    insertIndex = 0;
  } else {
    const afterIndex = taskIds.indexOf(validated.afterTaskId);
    insertIndex = afterIndex !== -1 ? afterIndex + 1 : taskIds.length;
  }

  taskIds.splice(insertIndex, 0, validated.taskId);

  await Promise.all(
    taskIds.map((id, index) =>
      db.update(tasks).set({ position: index }).where(eq(tasks.id, id))
    )
  );

  const [refreshed] = await db.query.tasks.findMany({
    where: eq(tasks.id, validated.taskId),
    limit: 1,
  });

  return mapDbTaskToSchema(refreshed);
}
