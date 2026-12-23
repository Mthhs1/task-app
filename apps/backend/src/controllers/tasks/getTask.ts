import { type FastifyRequest, type FastifyReply } from "fastify";
import { getTaskById } from "../../services/task/index.js";

export async function getTask(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const { taskId } = request.params as { taskId: string };
  const userId = (request as any).user.id as string;

  const task = await getTaskById(taskId, userId);
  if (!task) {
    return reply.code(404).send({ message: "Task not found" });
  }
  return task;
}
