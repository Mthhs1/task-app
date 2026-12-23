import type {
  CreateGroupInput,
  IMyGroup,
  InviteByUsernameInput,
  IPendingInvitation,
} from "@meu-projeto/types";
import { apiGet, apiPost } from "./client";

export const groupApi = {
  getMyGroups: () =>
    apiGet<{ groups: IMyGroup[] }>("/api/groups/my"),

  createGroup: (body: CreateGroupInput) =>
    apiPost<{ group: IMyGroup }, CreateGroupInput>("/api/groups", body),

  inviteByUsername: (groupId: string, body: InviteByUsernameInput) =>
    apiPost<{ message: string; invitation: unknown }, InviteByUsernameInput>(
      `/api/groups/${groupId}/invite-by-username`,
      body,
    ),

  getMyInvitations: () =>
    apiGet<{ invitations: IPendingInvitation[] }>("/api/groups/invitations"),

  acceptInvitation: (invitationId: string) =>
    apiPost<
      { message: string; organizationId: string },
      Record<string, never>
    >(`/api/groups/invitations/${invitationId}/accept`, {}),

  rejectInvitation: (invitationId: string) =>
    apiPost<{ message: string }, Record<string, never>>(
      `/api/groups/invitations/${invitationId}/reject`,
      {},
    ),
};
