import { apiGet, apiPatch, apiPost, type EntityId } from "./types";

export type NotificationItem = {
  id: EntityId;
  eventType: string;
  title: string;
  content?: string | null;
  targetUrl?: string | null;
  referenceId?: EntityId | null;
  read: boolean;
  createdAt: string;
};

export type NotificationListResponse = {
  unreadCount: number;
  items: NotificationItem[];
};

export function listNotifications(): Promise<NotificationListResponse> {
  return apiGet("/notifications");
}

export function markNotificationRead(id: EntityId): Promise<void> {
  return apiPatch(`/notifications/${id}/read`);
}

export function markAllNotificationsRead(): Promise<void> {
  return apiPost("/notifications/read-all");
}
