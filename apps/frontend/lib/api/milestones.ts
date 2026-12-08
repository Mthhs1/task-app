import type {
  IMilestone,
  CreateMilestoneInput,
  UpdateMilestoneInput,
} from "@meu-projeto/types";
import { apiGet, apiPost, apiPatch, apiDelete } from "./client";

// ============================================================================
// milestoneApi — Milestone CRUD endpoints (scoped to an org)
// ============================================================================

export const milestoneApi = {
  // List all milestones for an org
  list: (groupId: string) =>
    apiGet<IMilestone[]>(`/api/groups/${groupId}/milestones`),

  // Create a milestone (title, description, dueDate)
  create: (groupId: string, body: CreateMilestoneInput) =>
    apiPost<IMilestone, CreateMilestoneInput>(`/api/groups/${groupId}/milestones`, body),

  // Update a milestone (status: active → completed, etc.)
  update: (groupId: string, id: string, body: UpdateMilestoneInput) =>
    apiPatch<IMilestone, UpdateMilestoneInput>(`/api/groups/${groupId}/milestones/${id}`, body),

  // Delete a milestone (unlinks from tasks, doesn't delete tasks)
  delete: (groupId: string, id: string) =>
    apiDelete<IMilestone>(`/api/groups/${groupId}/milestones/${id}`),
};
