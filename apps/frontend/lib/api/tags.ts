import type { ITag, CreateTagInput } from "@meu-projeto/types";
import { apiGet, apiPost, apiDelete } from "./client";

export const tagApi = {
  list: (groupId: string) =>
    apiGet<ITag[]>(`/api/groups/${groupId}/tags`),

  create: (groupId: string, body: CreateTagInput) =>
    apiPost<ITag, CreateTagInput>(`/api/groups/${groupId}/tags`, body),

  delete: (groupId: string, tagId: string) =>
    apiDelete<ITag>(`/api/groups/${groupId}/tags/${tagId}`),
};
