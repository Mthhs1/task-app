import type { ITimeEntry, CreateTimeEntryInput } from "@meu-projeto/types";
import { apiGet, apiPost, apiDelete } from "./client";

export const timeApi = {
  list: (groupId: string, taskId: string) =>
    apiGet<ITimeEntry[]>(`/api/groups/${groupId}/tasks/${taskId}/time`),

  create: (groupId: string, taskId: string, body: CreateTimeEntryInput) =>
    apiPost<ITimeEntry, CreateTimeEntryInput>(`/api/groups/${groupId}/tasks/${taskId}/time`, body),

  delete: (groupId: string, entryId: string) =>
    apiDelete<ITimeEntry>(`/api/groups/${groupId}/time/${entryId}`),

  stats: (groupId: string) =>
    apiGet<Record<string, unknown>>(`/api/groups/${groupId}/time-stats`),
};
