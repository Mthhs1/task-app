import { describe, it, expect, vi, beforeEach } from "vitest";
import { getTaskById } from "./getTaskById.js";

const mockLimit = vi.fn();
const mockWhere = vi.fn(() => ({ limit: mockLimit }));
const mockFrom = vi.fn(() => ({ where: mockWhere }));
const mockSelect = vi.fn(() => ({ from: mockFrom }));
const mockFetchTaskWithRelations = vi.fn();

vi.mock("../../db/client.js", () => ({
  db: {
    select: (...args: unknown[]) => mockSelect(...args),
  },
}));

vi.mock("./fetchTaskWithRelations.js", () => ({
  fetchTaskWithRelations: (...args: unknown[]) =>
    mockFetchTaskWithRelations(...args),
}));

describe("getTaskById authorization", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null when the task does not exist", async () => {
    mockLimit.mockResolvedValueOnce([]);

    const result = await getTaskById("task-missing", "user-1");

    expect(result).toBeNull();
    expect(mockFetchTaskWithRelations).not.toHaveBeenCalled();
  });

  it("allows the owner to read a personal task", async () => {
    const task = { id: "task-1", title: "Personal task" };
    mockLimit.mockResolvedValueOnce([
      { id: "task-1", userId: "user-1", organizationId: null },
    ]);
    mockFetchTaskWithRelations.mockResolvedValueOnce(task);

    const result = await getTaskById("task-1", "user-1");

    expect(result).toEqual(task);
    expect(mockFetchTaskWithRelations).toHaveBeenCalledWith("task-1");
  });

  it("blocks a different user from reading another user's personal task (IDOR)", async () => {
    mockLimit.mockResolvedValueOnce([
      { id: "task-1", userId: "user-1", organizationId: null },
    ]);

    const result = await getTaskById("task-1", "user-2");

    expect(result).toBeNull();
    expect(mockFetchTaskWithRelations).not.toHaveBeenCalled();
  });

  it("allows an organization member to read a group task", async () => {
    const task = { id: "task-2", title: "Group task", orgId: "org-1" };
    mockLimit
      .mockResolvedValueOnce([
        { id: "task-2", userId: null, organizationId: "org-1" },
      ])
      .mockResolvedValueOnce([{ id: "member-1" }]);
    mockFetchTaskWithRelations.mockResolvedValueOnce(task);

    const result = await getTaskById("task-2", "user-1");

    expect(result).toEqual(task);
    expect(mockFetchTaskWithRelations).toHaveBeenCalledWith("task-2");
  });

  it("blocks a non-member from reading a group task (IDOR)", async () => {
    mockLimit
      .mockResolvedValueOnce([
        { id: "task-2", userId: null, organizationId: "org-1" },
      ])
      .mockResolvedValueOnce([]);

    const result = await getTaskById("task-2", "user-outsider");

    expect(result).toBeNull();
    expect(mockFetchTaskWithRelations).not.toHaveBeenCalled();
  });
});
