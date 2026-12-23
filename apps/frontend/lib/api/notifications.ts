import type { INotification } from "@meu-projeto/types";
import { apiGet, apiPatch } from "./client";

export const notificationApi = {
  list: () =>
    apiGet<INotification[]>("/api/notifications"),

  markRead: (id: string) =>
    apiPatch<INotification, { read: true }>(`/api/notifications/${id}/read`, { read: true }),

  markAllRead: () =>
    apiPatch<INotification[], Record<string, never>>("/api/notifications/read-all", {}),
};
