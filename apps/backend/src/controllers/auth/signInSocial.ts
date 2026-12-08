import { type FastifyRequest, type FastifyReply } from "fastify";
import { auth } from "../../auth/auth.js";
import { fromNodeHeaders } from "better-auth/node";
import { forwardResponse } from "./forwardResponse.js";

export async function signInSocial(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const { provider, callbackURL } = request.body as {
    provider: string;
    callbackURL: string;
  };
  const res = await auth.api.signInSocial({
    body: { provider, callbackURL },
    headers: fromNodeHeaders(request.headers),
    asResponse: true,
  });

  return forwardResponse(reply, res);
}
