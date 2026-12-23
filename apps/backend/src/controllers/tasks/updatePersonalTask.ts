import { type FastifyRequest, type FastifyReply } from "fastify";
import { updateTask } from "../../services/task/index.js";
import { type UpdateTaskInput } from "@meu-projeto/types";

export async function updatePersonalTask(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const user = (request as any).user;
  const { taskId } = request.params as { taskId: string };
  const body = request.body as UpdateTaskInput;

  try {
    const task = await updateTask(taskId, null, user.id, body);
    return task;
  } catch (err) {
    if (err instanceof Error && err.message === "Task not found") {
      return reply.code(404).send({ message: "Task not found" });
    }
    throw err;
  }
}
