import { eq, and } from "drizzle-orm";
import { db } from "../../db/client.js";
import { tasks } from "../../db/schema/index.js";

export async function deleteTask(
  taskId: string,
  orgId: string | null,
  userId: string | null
): Promise<boolean> {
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
    return false;
  }

  await db.delete(tasks).where(and(...whereClause));
  return true;
}
