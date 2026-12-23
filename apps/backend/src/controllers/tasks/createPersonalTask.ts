import { type FastifyRequest, type FastifyReply } from "fastify";
import { createTask } from "../../services/task/index.js";
import { type CreateTaskInput } from "@meu-projeto/types";

export async function createPersonalTask(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const user = (request as any).user;
  const body = request.body as CreateTaskInput;

  const task = await createTask(user.id, body);
  return reply.code(201).send(task);
}
