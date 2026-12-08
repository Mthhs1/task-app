import type { ITimeEntry, CreateTimeEntryInput } from "@meu-projeto/types";
import { apiGet, apiPost, apiDelete } from "./client";

// ============================================================================
// timeApi — Time tracking endpoints (scoped to an org + task)
// ============================================================================

export const timeApi = {
  // List time entries for a specific task
  list: (groupId: string, taskId: string) =>
    apiGet<ITimeEntry[]>(`/api/groups/${groupId}/tasks/${taskId}/time`),

  // Log a new time entry (startTime, endTime, duration, note)
  create: (groupId: string, taskId: string, body: CreateTimeEntryInput) =>
    apiPost<ITimeEntry, CreateTimeEntryInput>(`/api/groups/${groupId}/tasks/${taskId}/time`, body),

  // Delete a specific time entry by its ID
  delete: (groupId: string, entryId: string) =>
    apiDelete<ITimeEntry>(`/api/groups/${groupId}/time/${entryId}`),

  // Aggregated time stats per user, per task (for dashboards)
  stats: (groupId: string) =>
    apiGet<Record<string, unknown>>(`/api/groups/${groupId}/time-stats`),
};
