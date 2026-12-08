import { type FastifyRequest, type FastifyReply } from "fastify";
import { deleteTask } from "../../services/task/index.js";

export async function deletePersonalTask(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const user = (request as any).user;
  const { taskId } = request.params as { taskId: string };

  const deleted = await deleteTask(taskId, null, user.id);
  if (!deleted) {
    return reply.code(404).send({ message: "Task not found" });
  }
  return reply.code(204).send();
}
