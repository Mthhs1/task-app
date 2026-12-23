import { type FastifyRequest, type FastifyReply } from "fastify";
import { auth } from "../../auth/auth.js";
import { fromNodeHeaders } from "better-auth/node";
import { forwardResponse } from "./forwardResponse.js";

export async function logout(request: FastifyRequest, reply: FastifyReply) {
  const headers = fromNodeHeaders(request.headers);

  // Explicitly revoke the session from the database before signing out
  const session = await auth.api.getSession({ headers });
  if (session?.session?.token) {
    await auth.api.revokeSession({
      headers,
      body: { token: session.session.token },
    });
  }

  const res = await auth.api.signOut({
    headers,
    asResponse: true,
  });

  return forwardResponse(reply, res);
}
