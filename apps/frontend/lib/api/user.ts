import type { UpdateUsernameInput } from "@meu-projeto/types";
import { apiPatch } from "./client";

export const userApi = {
  updateUsername: (body: UpdateUsernameInput) =>
    apiPatch<{ user: { id: string; username: string } }, UpdateUsernameInput>(
      "/api/user/username",
      body,
    ),
};
