import { type FastifyRequest, type FastifyReply } from "fastify";
import { updateTask } from "../../services/task/index.js";
import { type UpdateTaskInput } from "@meu-projeto/types";

export async function updateOrgTask(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const { groupId, taskId } = request.params as { groupId: string; taskId: string };
  const body = request.body as UpdateTaskInput;

  try {
    const task = await updateTask(taskId, groupId, null, body);
    return task;
  } catch (err) {
    if (err instanceof Error && err.message === "Task not found") {
      return reply.code(404).send({ message: "Task not found" });
    }
    throw err;
  }
}
