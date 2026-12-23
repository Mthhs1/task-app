import { type FastifyRequest, type FastifyReply } from "fastify";
import { auth } from "../../auth/auth.js";
import { fromNodeHeaders } from "better-auth/node";
import { forwardResponse } from "./forwardResponse.js";

export async function getSession(request: FastifyRequest, reply: FastifyReply) {
  const res = await auth.api.getSession({
    headers: fromNodeHeaders(request.headers),
    asResponse: true,
  });
  return forwardResponse(reply, res);
}
