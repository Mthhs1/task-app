import type { IComment, CreateCommentInput } from "@meu-projeto/types";
import { apiGet, apiPost, apiDelete } from "./client";

// ============================================================================
// commentApi — Comment endpoints (scoped to an org + task)
// ============================================================================

export const commentApi = {
  // List all comments on a task (threaded view)
  list: (groupId: string, taskId: string) =>
    apiGet<IComment[]>(`/api/groups/${groupId}/tasks/${taskId}/comments`),

  // Create a comment (content supports @mentions; backend auto-creates
  // mention records and notifications)
  create: (groupId: string, taskId: string, body: CreateCommentInput) =>
    apiPost<IComment, CreateCommentInput>(`/api/groups/${groupId}/tasks/${taskId}/comments`, body),

  // Delete a comment by its ID (not scoped to org — commentId is globally unique)
  delete: (commentId: string) =>
    apiDelete<IComment>(`/api/comments/${commentId}`),
};
