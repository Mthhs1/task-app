import { describe, it, expect, vi, beforeEach } from "vitest";
import { type FastifyRequest, type FastifyReply } from "fastify";
import { requireAuth } from "./auth.middleware.js";
import { getSession } from "../auth/session.js";

vi.mock("../auth/session.js", () => ({
  getSession: vi.fn(),
}));

function createMockReply() {
  const send = vi.fn().mockReturnThis();
  const status = vi.fn().mockReturnValue({ send });
  return {
    reply: { status, send } as unknown as FastifyReply,
    status,
    send,
  };
}

describe("requireAuth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 Unauthorized when no session exists", async () => {
    vi.mocked(getSession).mockResolvedValue(null);

    const request = {
      headers: { cookie: "invalid-cookie" },
    } as unknown as FastifyRequest;
    const { reply, status, send } = createMockReply();

    await requireAuth(request, reply);

    expect(getSession).toHaveBeenCalledWith(request.headers);
    expect(status).toHaveBeenCalledWith(401);
    expect(send).toHaveBeenCalledWith({ message: "Unauthorized" });
    expect((request as any).user).toBeUndefined();
  });

  it("attaches session.user to request when session is valid", async () => {
    const mockUser = {
      id: "user-1",
      email: "dev@example.com",
      name: "Dev User",
    };

    vi.mocked(getSession).mockResolvedValue({
      user: mockUser,
      session: { id: "sess-1", token: "tok-1" },
    } as any);

    const request = {
      headers: { cookie: "better-auth.session_token=valid" },
    } as unknown as FastifyRequest;
    const { reply, status, send } = createMockReply();

    await requireAuth(request, reply);

    expect(getSession).toHaveBeenCalledWith(request.headers);
    expect(status).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
    expect((request as any).user).toEqual(mockUser);
  });
});
