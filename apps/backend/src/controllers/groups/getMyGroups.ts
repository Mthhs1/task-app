import { type FastifyRequest, type FastifyReply } from "fastify";
import { eq, and, count, isNull } from "drizzle-orm";
import { db } from "../../db/client.js";
import { organization, member, tasks } from "../../db/schema/index.js";

export async function getMyGroups(request: FastifyRequest, reply: FastifyReply) {
  const userId = (request as any).user.id;

  const memberships = await db
    .select({
      id: organization.id,
      name: organization.name,
      slug: organization.slug,
      logo: organization.logo,
      role: member.role,
    })
    .from(member)
    .innerJoin(organization, eq(organization.id, member.organizationId))
    .where(eq(member.userId, userId));

  if (memberships.length === 0) {
    return reply.send({ groups: [] });
  }

  const groupsWithCounts = await Promise.all(
    memberships.map(async (m) => {
      const [{ value: taskCount }] = await db
        .select({ value: count() })
        .from(tasks)
        .where(
          and(
            eq(tasks.organizationId, m.id),
            isNull(tasks.parentId)
          )
        );

      return {
        ...m,
        taskCount,
      };
    })
  );

  return reply.send({ groups: groupsWithCounts });
}
