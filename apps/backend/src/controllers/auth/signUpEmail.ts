import { type FastifyRequest, type FastifyReply } from "fastify";
import { auth } from "../../auth/auth.js";
import { fromNodeHeaders } from "better-auth/node";
import { forwardResponse } from "./forwardResponse.js";

export async function signUpEmail(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const { name, username, email, password } = request.body as {
    name: string;
    username: string;
    email: string;
    password: string;
  };
  const res = await auth.api.signUpEmail({
    body: { name, username, email, password },
    headers: fromNodeHeaders(request.headers),
    asResponse: true,
  });
  return forwardResponse(reply, res);
}
