import { describe, it, expect } from "vitest";
import { mapDbTaskToSchema } from "./mapDbTaskToSchema.js";
import { type tasks } from "../../db/schema/index.js";
import { type ITask } from "@meu-projeto/types";

describe("mapDbTaskToSchema", () => {
  it("maps a populated database task row to ITask and renames organizationId to orgId", () => {
    const now = new Date("2026-01-15T12:00:00.000Z");
    const dueDate = new Date("2026-01-20T18:00:00.000Z");

    const dbRow: typeof tasks.$inferSelect = {
      id: "task-1",
      organizationId: "org-1",
      userId: null,
      parentId: "parent-1",
      title: "Refactor backend",
      description: "Split services and controllers",
      priority: "high",
      status: "in_progress",
      assigneeId: "user-2",
      milestoneId: "milestone-1",
      dueDate,
      timeEstimateMinutes: 90,
      completedAt: null,
      createdById: "user-1",
      position: 3,
      createdAt: now,
      updatedAt: now,
    };

    const result: ITask = mapDbTaskToSchema(dbRow);

    expect(result).toEqual({
      id: "task-1",
      title: "Refactor backend",
      description: "Split services and controllers",
      status: "in_progress",
      priority: "high",
      dueDate,
      timeEstimateMinutes: 90,
      completedAt: null,
      assigneeId: "user-2",
      milestoneId: "milestone-1",
      parentId: "parent-1",
      orgId: "org-1",
      createdAt: now,
      updatedAt: now,
    });
  });

  it("maps a personal task row with nullable fields set to null", () => {
    const now = new Date("2026-01-15T12:00:00.000Z");

    const dbRow: typeof tasks.$inferSelect = {
      id: "task-2",
      organizationId: null,
      userId: "user-1",
      parentId: null,
      title: "Personal task",
      description: null,
      priority: "medium",
      status: "todo",
      assigneeId: null,
      milestoneId: null,
      dueDate: null,
      timeEstimateMinutes: null,
      completedAt: null,
      createdById: "user-1",
      position: 0,
      createdAt: now,
      updatedAt: now,
    };

    const result = mapDbTaskToSchema(dbRow);

    expect(result.orgId).toBeNull();
    expect(result.description).toBeNull();
    expect(result.dueDate).toBeNull();
    expect(result.assigneeId).toBeNull();
    expect(result.milestoneId).toBeNull();
    expect(result.parentId).toBeNull();
    expect(result.timeEstimateMinutes).toBeNull();
    expect(result.completedAt).toBeNull();
  });
});
