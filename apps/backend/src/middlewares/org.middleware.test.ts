import { describe, it, expect, vi, beforeEach } from "vitest";
import { type FastifyRequest, type FastifyReply } from "fastify";
import { requireOrgMember } from "./org.middleware.js";
import { db } from "../db/client.js";

vi.mock("../db/client.js", () => ({
  db: {
    query: {
      member: {
        findFirst: vi.fn(),
      },
    },
  },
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

describe("requireOrgMember", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 Unauthorized when request.user is missing", async () => {
    const request = {
      params: { groupId: "org-1" },
    } as unknown as FastifyRequest;
    const { reply, status, send } = createMockReply();

    await requireOrgMember(request, reply);

    expect(status).toHaveBeenCalledWith(401);
    expect(send).toHaveBeenCalledWith({ message: "Unauthorized" });
    expect(db.query.member.findFirst).not.toHaveBeenCalled();
    expect((request as any).member).toBeUndefined();
  });

  it("returns 403 Forbidden when user is not a member of the organization", async () => {
    vi.mocked(db.query.member.findFirst).mockResolvedValue(undefined);

    const request = {
      user: { id: "user-1" },
      params: { groupId: "org-999" },
    } as unknown as FastifyRequest;
    const { reply, status, send } = createMockReply();

    await requireOrgMember(request, reply);

    expect(db.query.member.findFirst).toHaveBeenCalledTimes(1);
    expect(status).toHaveBeenCalledWith(403);
    expect(send).toHaveBeenCalledWith({
      message: "Forbidden - not a member of this organization",
    });
    expect((request as any).member).toBeUndefined();
  });

  it("attaches member record to request when user belongs to the organization", async () => {
    const mockMember = {
      id: "member-1",
      organizationId: "org-1",
      userId: "user-1",
      role: "admin",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    };

    vi.mocked(db.query.member.findFirst).mockResolvedValue(mockMember as any);

    const request = {
      user: { id: "user-1" },
      params: { groupId: "org-1" },
    } as unknown as FastifyRequest;
    const { reply, status, send } = createMockReply();

    await requireOrgMember(request, reply);

    expect(db.query.member.findFirst).toHaveBeenCalledTimes(1);
    expect(status).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
    expect((request as any).member).toEqual(mockMember);
  });
});
