import { describe, it, expect, vi, beforeEach } from "vitest";
import { acceptInvitation, rejectInvitation } from "./invitations.js";

const mockLimit = vi.fn();
const mockWhere = vi.fn(() => ({ limit: mockLimit }));
const mockFrom = vi.fn(() => ({ where: mockWhere }));
const mockSelect = vi.fn(() => ({ from: mockFrom }));
const mockUpdateWhere = vi.fn();
const mockUpdateSet = vi.fn(() => ({ where: mockUpdateWhere }));
const mockUpdate = vi.fn(() => ({ set: mockUpdateSet }));
const mockInsertValues = vi.fn();
const mockInsert = vi.fn(() => ({ values: mockInsertValues }));

const mockTx = {
  select: (...args: unknown[]) => mockSelect(...args),
  insert: (...args: unknown[]) => mockInsert(...args),
  update: (...args: unknown[]) => mockUpdate(...args),
};

const mockTransaction = vi.fn(async (cb: (tx: typeof mockTx) => Promise<void>) =>
  cb(mockTx),
);

vi.mock("../../db/client.js", () => ({
  db: {
    select: (...args: unknown[]) => mockSelect(...args),
    update: (...args: unknown[]) => mockUpdate(...args),
    transaction: (...args: unknown[]) =>
      mockTransaction(...(args as [(tx: typeof mockTx) => Promise<void>])),
  },
}));

function makeReply() {
  const send = vi.fn();
  const code = vi.fn(() => ({ send }));
  return { code, send } as any;
}

describe("group invitations controller", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 404 when accepting an invitation belonging to another email", async () => {
    mockLimit.mockResolvedValueOnce([
      {
        id: "inv-1",
        organizationId: "org-1",
        email: "other@example.com",
        role: "member",
        status: "pending",
        expiresAt: new Date(Date.now() + 60_000),
      },
    ]);

    const reply = makeReply();
    const request = {
      user: { id: "user-1", email: "me@example.com" },
      params: { invitationId: "inv-1" },
    } as any;

    await acceptInvitation(request, reply);

    expect(reply.code).toHaveBeenCalledWith(404);
    expect(mockTransaction).not.toHaveBeenCalled();
  });

  it("returns 400 when accepting an expired invitation", async () => {
    mockLimit.mockResolvedValueOnce([
      {
        id: "inv-2",
        organizationId: "org-1",
        email: "me@example.com",
        role: "member",
        status: "pending",
        expiresAt: new Date(Date.now() - 60_000),
      },
    ]);

    const reply = makeReply();
    const request = {
      user: { id: "user-1", email: "me@example.com" },
      params: { invitationId: "inv-2" },
    } as any;

    await acceptInvitation(request, reply);

    expect(reply.code).toHaveBeenCalledWith(400);
    expect(mockTransaction).not.toHaveBeenCalled();
  });

  it("accepts a valid pending invitation and adds user as a member", async () => {
    mockLimit
      .mockResolvedValueOnce([
        {
          id: "inv-3",
          organizationId: "org-1",
          email: "me@example.com",
          role: "member",
          status: "pending",
          expiresAt: new Date(Date.now() + 60_000),
        },
      ])
      .mockResolvedValueOnce([]);

    const reply = makeReply();
    const request = {
      user: { id: "user-1", email: "me@example.com" },
      params: { invitationId: "inv-3" },
    } as any;

    await acceptInvitation(request, reply);

    expect(mockTransaction).toHaveBeenCalledTimes(1);
    expect(mockInsertValues).toHaveBeenCalledWith(
      expect.objectContaining({
        organizationId: "org-1",
        userId: "user-1",
        role: "member",
      }),
    );
    expect(mockUpdateSet).toHaveBeenCalledWith({ status: "accepted" });
    expect(reply.code).toHaveBeenCalledWith(200);
  });

  it("rejects a valid pending invitation", async () => {
    mockLimit.mockResolvedValueOnce([
      {
        id: "inv-4",
        email: "me@example.com",
        status: "pending",
      },
    ]);

    const reply = makeReply();
    const request = {
      user: { id: "user-1", email: "me@example.com" },
      params: { invitationId: "inv-4" },
    } as any;

    await rejectInvitation(request, reply);

    expect(mockUpdateSet).toHaveBeenCalledWith({ status: "rejected" });
    expect(reply.code).toHaveBeenCalledWith(200);
  });
});
