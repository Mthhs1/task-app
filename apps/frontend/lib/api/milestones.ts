import type {
  IMilestone,
  CreateMilestoneInput,
  UpdateMilestoneInput,
} from "@meu-projeto/types";
import { apiGet, apiPost, apiPatch, apiDelete } from "./client";

export const milestoneApi = {
  list: (groupId: string) =>
    apiGet<IMilestone[]>(`/api/groups/${groupId}/milestones`),

  create: (groupId: string, body: CreateMilestoneInput) =>
    apiPost<IMilestone, CreateMilestoneInput>(`/api/groups/${groupId}/milestones`, body),

  update: (groupId: string, id: string, body: UpdateMilestoneInput) =>
    apiPatch<IMilestone, UpdateMilestoneInput>(`/api/groups/${groupId}/milestones/${id}`, body),

  delete: (groupId: string, id: string) =>
    apiDelete<IMilestone>(`/api/groups/${groupId}/milestones/${id}`),
};
