import { eq, count } from "drizzle-orm";
import { db } from "../../db/client.js";
import { tasks, timeEntries, comments } from "../../db/schema/index.js";
import { mapDbTaskToSchema } from "./mapDbTaskToSchema.js";
import { type TaskWithRelations } from "./types.js";

export async function fetchTaskWithRelations(
  taskId: string
): Promise<TaskWithRelations | null> {
  const taskRow = await db.query.tasks.findFirst({
    where: eq(tasks.id, taskId),
    with: {
      subtasks: {
        with: {
          assignee: true,
          createdBy: true,
        },
      },
      taskTags: {
        with: {
          tag: true,
        },
      },
    },
  });

  if (!taskRow) return null;

  const [{ value: commentsCount }] = await db
    .select({ value: count() })
    .from(comments)
    .where(eq(comments.taskId, taskId));

  const [{ value: timeEntriesCount }] = await db
    .select({ value: count() })
    .from(timeEntries)
    .where(eq(timeEntries.taskId, taskId));

  const subtasksMapped: TaskWithRelations[] = [];
  for (const sub of taskRow.subtasks) {
    const subComments = await db
      .select({ value: count() })
      .from(comments)
      .where(eq(comments.taskId, sub.id));
    const subTime = await db
      .select({ value: count() })
      .from(timeEntries)
      .where(eq(timeEntries.taskId, sub.id));

    subtasksMapped.push({
      ...mapDbTaskToSchema(sub),
      subtasks: [],
      tags: [],
      commentsCount: subComments[0].value,
      timeEntriesCount: subTime[0].value,
    });
  }

  return {
    ...mapDbTaskToSchema(taskRow),
    subtasks: subtasksMapped,
    tags: taskRow.taskTags.map((tt) => ({
      id: tt.tag.id,
      name: tt.tag.name,
      color: tt.tag.color,
    })),
    commentsCount,
    timeEntriesCount,
  };
}
