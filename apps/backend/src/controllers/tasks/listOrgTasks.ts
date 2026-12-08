import { type FastifyRequest, type FastifyReply } from "fastify";
import { listTasks } from "../../services/task/index.js";
import { type TaskListQuery } from "@meu-projeto/types";

export async function listOrgTasks(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const { groupId } = request.params as { groupId: string };
  const query = request.query as TaskListQuery;

  const result = await listTasks(groupId, null, query);
  return result;
}
