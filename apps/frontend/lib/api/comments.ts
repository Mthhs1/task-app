import type { IComment, CreateCommentInput } from "@meu-projeto/types";
import { apiGet, apiPost, apiDelete } from "./client";

export const commentApi = {
  list: (groupId: string, taskId: string) =>
    apiGet<IComment[]>(`/api/groups/${groupId}/tasks/${taskId}/comments`),

  create: (groupId: string, taskId: string, body: CreateCommentInput) =>
    apiPost<IComment, CreateCommentInput>(`/api/groups/${groupId}/tasks/${taskId}/comments`, body),

  delete: (commentId: string) =>
    apiDelete<IComment>(`/api/comments/${commentId}`),
};
