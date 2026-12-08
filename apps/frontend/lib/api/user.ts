import type { UpdateUsernameInput } from "@meu-projeto/types";
import { apiPatch } from "./client";

// ============================================================================
// userApi — User endpoints (scoped to the authenticated user)
// ============================================================================

export const userApi = {
  // Update the current user's username
  updateUsername: (body: UpdateUsernameInput) =>
    apiPatch<{ user: { id: string; username: string } }, UpdateUsernameInput>(
      "/api/user/username",
      body,
    ),
};
