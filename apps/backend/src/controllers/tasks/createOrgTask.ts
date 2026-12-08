import { type FastifyRequest, type FastifyReply } from "fastify";
import { createTask } from "../../services/task/index.js";
import { type CreateTaskInput } from "@meu-projeto/types";

export async function createOrgTask(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const user = (request as any).user;
  const { groupId } = request.params as { groupId: string };
  const body = request.body as CreateTaskInput;

  const task = await createTask(user.id, { ...body, orgId: groupId });
  return reply.code(201).send(task);
}
