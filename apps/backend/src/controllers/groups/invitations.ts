import { type FastifyRequest, type FastifyReply } from "fastify";
import { and, desc, eq, gt } from "drizzle-orm";
import { db } from "../../db/client.js";
import { invitation, member, organization, user } from "../../db/schema/index.js";

type AuthedUser = {
  id: string;
  email: string;
};

export async function getMyInvitations(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const currentUser = (request as any).user as AuthedUser;

  const rows = await db
    .select({
      id: invitation.id,
      organizationId: invitation.organizationId,
      organizationName: organization.name,
      role: invitation.role,
      inviterName: user.name,
      inviterUsername: user.username,
      expiresAt: invitation.expiresAt,
      createdAt: invitation.createdAt,
    })
    .from(invitation)
    .innerJoin(organization, eq(organization.id, invitation.organizationId))
    .innerJoin(user, eq(user.id, invitation.inviterId))
    .where(
      and(
        eq(invitation.email, currentUser.email),
        eq(invitation.status, "pending"),
        gt(invitation.expiresAt, new Date()),
      ),
    )
    .orderBy(desc(invitation.createdAt));

  return reply.send({
    invitations: rows.map((row) => ({
      ...row,
      role: row.role ?? "member",
    })),
  });
}

export async function acceptInvitation(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const currentUser = (request as any).user as AuthedUser;
  const { invitationId } = request.params as { invitationId: string };

  const [inv] = await db
    .select({
      id: invitation.id,
      organizationId: invitation.organizationId,
      email: invitation.email,
      role: invitation.role,
      status: invitation.status,
      expiresAt: invitation.expiresAt,
    })
    .from(invitation)
    .where(eq(invitation.id, invitationId))
    .limit(1);

  if (!inv || inv.email !== currentUser.email) {
    return reply.code(404).send({ message: "Convite não encontrado" });
  }

  if (inv.status !== "pending") {
    return reply
      .code(400)
      .send({ message: "Este convite já foi respondido" });
  }

  if (inv.expiresAt <= new Date()) {
    return reply.code(400).send({ message: "Este convite expirou" });
  }

  await db.transaction(async (tx) => {
    const [existingMember] = await tx
      .select({ id: member.id })
      .from(member)
      .where(
        and(
          eq(member.organizationId, inv.organizationId),
          eq(member.userId, currentUser.id),
        ),
      )
      .limit(1);

    if (!existingMember) {
      await tx.insert(member).values({
        id: crypto.randomUUID(),
        organizationId: inv.organizationId,
        userId: currentUser.id,
        role: inv.role || "member",
      });
    }

    await tx
      .update(invitation)
      .set({ status: "accepted" })
      .where(eq(invitation.id, inv.id));
  });

  return reply.code(200).send({
    message: "Convite aceito! Você agora faz parte do grupo.",
    organizationId: inv.organizationId,
  });
}

export async function rejectInvitation(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const currentUser = (request as any).user as AuthedUser;
  const { invitationId } = request.params as { invitationId: string };

  const [inv] = await db
    .select({
      id: invitation.id,
      email: invitation.email,
      status: invitation.status,
    })
    .from(invitation)
    .where(eq(invitation.id, invitationId))
    .limit(1);

  if (!inv || inv.email !== currentUser.email) {
    return reply.code(404).send({ message: "Convite não encontrado" });
  }

  if (inv.status !== "pending") {
    return reply
      .code(400)
      .send({ message: "Este convite já foi respondido" });
  }

  await db
    .update(invitation)
    .set({ status: "rejected" })
    .where(eq(invitation.id, inv.id));

  return reply.code(200).send({ message: "Convite recusado." });
}
