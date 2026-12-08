import { type FastifyRequest, type FastifyReply } from "fastify";
import { reorderTask } from "../../services/task/index.js";
import { type TaskReorderInput } from "@meu-projeto/types";

export async function reorderOrgTask(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const { groupId, taskId } = request.params as { groupId: string; taskId: string };
  const body = request.body as TaskReorderInput;

  try {
    const task = await reorderTask(taskId, groupId, null, body);
    return task;
  } catch (err) {
    if (err instanceof Error && err.message === "Task not found") {
      return reply.code(404).send({ message: "Task not found" });
    }
    throw err;
  }
}
