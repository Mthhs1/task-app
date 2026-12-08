import type { ITag, CreateTagInput } from "@meu-projeto/types";
import { apiGet, apiPost, apiDelete } from "./client";

// ============================================================================
// tagApi — Tag CRUD endpoints (scoped to an org)
// ============================================================================

export const tagApi = {
  // List all tags for an org
  list: (groupId: string) =>
    apiGet<ITag[]>(`/api/groups/${groupId}/tags`),

  // Create a new tag (name + color)
  create: (groupId: string, body: CreateTagInput) =>
    apiPost<ITag, CreateTagInput>(`/api/groups/${groupId}/tags`, body),

  // Delete a tag (also removes all task_tags associations)
  delete: (groupId: string, tagId: string) =>
    apiDelete<ITag>(`/api/groups/${groupId}/tags/${tagId}`),
};
