import { type FastifyRequest, type FastifyReply } from "fastify";
import { eq } from "drizzle-orm";
import { db } from "../../db/client.js";
import { organization, member } from "../../db/schema/index.js";

export async function createGroup(request: FastifyRequest, reply: FastifyReply) {
  const userId = (request as any).user.id;
  const { name } = request.body as { name: string };

  const slug = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const existing = await db
    .select()
    .from(organization)
    .where(eq(organization.slug, slug))
    .limit(1);

  if (existing.length > 0) {
    return reply.code(400).send({ message: "Já existe um grupo com este nome" });
  }

  const orgId = crypto.randomUUID();

  await db.insert(organization).values({
    id: orgId,
    name,
    slug,
  });

  await db.insert(member).values({
    id: crypto.randomUUID(),
    organizationId: orgId,
    userId,
    role: "admin",
  });

  return reply.code(201).send({
    group: {
      id: orgId,
      name,
      slug,
      logo: null,
      role: "admin",
      taskCount: 0,
    },
  });
}
