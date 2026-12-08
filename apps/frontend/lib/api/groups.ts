import type { IMyGroup, CreateGroupInput } from "@meu-projeto/types";
import { apiGet, apiPost } from "./client";

// ============================================================================
// groupApi — Group endpoints
// ============================================================================

export const groupApi = {
  // List all groups the current user belongs to
  getMyGroups: () =>
    apiGet<{ groups: IMyGroup[] }>("/api/groups/my"),

  // Create a new group
  createGroup: (body: CreateGroupInput) =>
    apiPost<{ group: IMyGroup }, CreateGroupInput>("/api/groups", body),
};
