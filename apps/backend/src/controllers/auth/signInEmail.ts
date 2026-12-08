import { type FastifyRequest, type FastifyReply } from "fastify";
import { auth } from "../../auth/auth.js";
import { fromNodeHeaders } from "better-auth/node";
import { forwardResponse } from "./forwardResponse.js";

export async function signInEmail(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const { email, password } = request.body as {
    email: string;
    password: string;
  };
  const res = await auth.api.signInEmail({
    body: { email, password },
    headers: fromNodeHeaders(request.headers),
    asResponse: true,
  });
  return forwardResponse(reply, res);
}
