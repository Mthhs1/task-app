import type { INotification } from "@meu-projeto/types";
import { apiGet, apiPatch } from "./client";

// ============================================================================
// notificationApi — Notification endpoints (scoped to the authenticated user)
// ============================================================================

export const notificationApi = {
  // List all notifications for the current user (sorted by createdAt desc)
  list: () =>
    apiGet<INotification[]>("/api/notifications"),

  // Mark a specific notification as read
  markRead: (id: string) =>
    apiPatch<INotification, { read: true }>(`/api/notifications/${id}/read`, { read: true }),

  // Mark ALL notifications as read (bulk operation)
  markAllRead: () =>
    apiPatch<INotification[], Record<string, never>>("/api/notifications/read-all", {}),
};
