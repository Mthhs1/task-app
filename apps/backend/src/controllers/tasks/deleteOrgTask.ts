import { type FastifyRequest, type FastifyReply } from "fastify";
import { deleteTask } from "../../services/task/index.js";

export async function deleteOrgTask(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const { groupId, taskId } = request.params as { groupId: string; taskId: string };

  const deleted = await deleteTask(taskId, groupId, null);
  if (!deleted) {
    return reply.code(404).send({ message: "Task not found" });
  }
  return reply.code(204).send();
}
