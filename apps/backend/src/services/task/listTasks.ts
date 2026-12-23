import { eq, and, asc, desc, count, isNull, ilike } from "drizzle-orm";
import { db } from "../../db/client.js";
import { tasks, timeEntries, comments } from "../../db/schema/index.js";
import { taskListQuerySchema, type TaskListQuery } from "@meu-projeto/types";
import { mapDbTaskToSchema } from "./mapDbTaskToSchema.js";
import { type TaskWithRelations, type ListTasksResult } from "./types.js";

export async function listTasks(
  orgId: string | null,
  userId: string | null,
  query: TaskListQuery
): Promise<ListTasksResult> {
  const validated = taskListQuerySchema.parse(query);

  const conditions: any[] = [isNull(tasks.parentId)];

  if (orgId) {
    conditions.push(eq(tasks.organizationId, orgId));
  } else if (userId) {
    conditions.push(eq(tasks.userId, userId));
  }

  if (validated.status) conditions.push(eq(tasks.status, validated.status));
  if (validated.priority) conditions.push(eq(tasks.priority, validated.priority));
  if (validated.assigneeId) conditions.push(eq(tasks.assigneeId, validated.assigneeId));
  if (validated.milestoneId) conditions.push(eq(tasks.milestoneId, validated.milestoneId));
  if (validated.search) {
    conditions.push(ilike(tasks.title, `%${validated.search}%`));
  }

  const dbTasks = await db.query.tasks.findMany({
    where: and(...conditions),
    orderBy: [asc(tasks.position), desc(tasks.createdAt)],
    with: {
      subtasks: {
        orderBy: [asc(tasks.position), desc(tasks.createdAt)],
      },
      taskTags: {
        with: {
          tag: true,
        },
      },
      assignee: true,
      createdBy: true,
    },
  });

  const result: TaskWithRelations[] = [];
  for (const t of dbTasks) {
    const [{ value: commentsCount }] = await db
      .select({ value: count() })
      .from(comments)
      .where(eq(comments.taskId, t.id));
    const [{ value: timeEntriesCount }] = await db
      .select({ value: count() })
      .from(timeEntries)
      .where(eq(timeEntries.taskId, t.id));

    result.push({
      ...mapDbTaskToSchema(t),
      subtasks: t.subtasks.map((sub) => ({
        ...mapDbTaskToSchema(sub),
        subtasks: [],
        tags: [],
        commentsCount: 0,
        timeEntriesCount: 0,
      })),
      tags: t.taskTags.map((tt) => ({
        id: tt.tag.id,
        name: tt.tag.name,
        color: tt.tag.color,
      })),
      commentsCount,
      timeEntriesCount,
    });
  }

  return { tasks: result, total: result.length };
}
