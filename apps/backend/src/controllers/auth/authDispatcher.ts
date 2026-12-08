import { type FastifyRequest, type FastifyReply } from "fastify";
import { signInEmail } from "./signInEmail.js";
import { signUpEmail } from "./signUpEmail.js";
import { signInSocial } from "./signInSocial.js";
import { logout } from "./logout.js";

export async function authDispatcher(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const { action } = request.body as { action: string };

  switch (action) {
    case "sign-in-email":
      return signInEmail(request, reply);
    case "sign-up-email":
      return signUpEmail(request, reply);
    case "sign-in-social":
      return signInSocial(request, reply);
    case "logout":
      return logout(request, reply);
    default:
      return reply
        .status(400)
        .send({ message: `Invalid action: ${action}` });
  }
}
