import { type FastifyRequest, type FastifyReply } from "fastify";
import { listTasks } from "../../services/task/index.js";
import { type TaskListQuery } from "@meu-projeto/types";

export async function listPersonalTasks(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const user = (request as any).user;
  const query = request.query as TaskListQuery;

  const result = await listTasks(null, user.id, query);
  return result;
}
