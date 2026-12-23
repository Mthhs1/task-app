import { type FastifyInstance } from "fastify";
import { eq, and } from "drizzle-orm";
import { db } from "../db/client.js";
import { user, member } from "../db/schema/index.js";
import { auth } from "../auth/auth.js";
import { fromNodeHeaders } from "better-auth/node";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireOrgMember } from "../middlewares/org.middleware.js";
import {
  getMyGroups,
  createGroup,
  getMyInvitations,
  acceptInvitation,
  rejectInvitation,
} from "../controllers/groups/index.js";
import { createGroupSchema, inviteByUsernameSchema } from "@meu-projeto/types";
import * as z from "zod";

export async function organizationRoutes(app: FastifyInstance) {
  app.post(
    "/api/groups/:groupId/invite-by-username",
    { preHandler: [requireAuth, requireOrgMember] },
    async (request, reply) => {
      const orgMember = (request as any).member as { role?: string } | undefined;
      if (orgMember?.role !== "owner" && orgMember?.role !== "admin") {
        return reply
          .status(403)
          .send({ message: "Apenas administradores podem convidar usuários" });
      }

      const parsed = inviteByUsernameSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          message: "Informe um nome de usuário válido",
          errors: z.flattenError(parsed.error),
        });
      }

      const normalizedUsername = parsed.data.username.trim().toLowerCase();
      const { groupId } = request.params as { groupId: string };

      const foundUser = await db
        .select()
        .from(user)
        .where(eq(user.username, normalizedUsername))
        .limit(1);

      if (foundUser.length === 0) {
        return reply.status(404).send({ message: "Usuário não encontrado" });
      }

      const targetUser = foundUser[0];

      const existingMember = await db
        .select()
        .from(member)
        .where(
          and(
            eq(member.organizationId, groupId),
            eq(member.userId, targetUser.id),
          ),
        )
        .limit(1);

      if (existingMember.length > 0) {
        return reply
          .status(400)
          .send({ message: "Este usuário já participa do grupo" });
      }

      try {
        const result = await auth.api.createInvitation({
          body: {
            organizationId: groupId,
            email: targetUser.email,
            role: "member",
          },
          headers: fromNodeHeaders(request.headers),
        });

        return reply.status(201).send({
          message: `Convite enviado para @${normalizedUsername}`,
          invitation: result,
        });
      } catch (error) {
        const errorMessage =
          error instanceof Error && error.message
            ? error.message
            : "Falha ao enviar convite";
        return reply.status(500).send({ message: errorMessage });
      }
    },
  );

  app.get(
    "/api/groups/invitations",
    { preHandler: [requireAuth] },
    async (request, reply) => {
      return getMyInvitations(request, reply);
    },
  );

  app.post(
    "/api/groups/invitations/:invitationId/accept",
    { preHandler: [requireAuth] },
    async (request, reply) => {
      return acceptInvitation(request, reply);
    },
  );

  app.post(
    "/api/groups/invitations/:invitationId/reject",
    { preHandler: [requireAuth] },
    async (request, reply) => {
      return rejectInvitation(request, reply);
    },
  );

  app.get(
    "/api/groups/my",
    { preHandler: [requireAuth] },
    async (request, reply) => {
      return getMyGroups(request, reply);
    },
  );

  app.post(
    "/api/groups",
    { preHandler: [requireAuth] },
    async (request, reply) => {
      const parsed = createGroupSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({
          message: "Validation error",
          errors: z.flattenError(parsed.error),
        });
      }
      (request as any).body = parsed.data;
      return createGroup(request, reply);
    },
  );
}
