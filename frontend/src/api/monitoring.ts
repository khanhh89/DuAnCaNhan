import { apiGet, apiPatch, apiPost, type AuditLog, type EntityId, type Notification, type SlaPolicy } from "./types";

export type NotificationList = {
  unreadCount: number;
  items: Notification[];
};

export type SlaPolicyInput = {
  branchId?: EntityId;
  priority: SlaPolicy["priority"];
  targetMinutes: number;
};

export function listNotifications(): Promise<NotificationList> {
  return apiGet("/notifications");
}

export function markNotificationRead(id: EntityId): Promise<void> {
  return apiPatch(`/notifications/${id}/read`);
}

export function markAllNotificationsRead(): Promise<void> {
  return apiPost("/notifications/read-all");
}

export function listSlaPolicies(): Promise<SlaPolicy[]> {
  return apiGet("/sla-policies");
}

export function saveSlaPolicy(input: SlaPolicyInput): Promise<SlaPolicy> {
  return apiPost("/sla-policies", input);
}

export function getSlaAudit(entityId: EntityId): Promise<AuditLog[]> {
  return apiGet("/sla-policies/audit", { params: { entityType: "SLA_POLICY", entityId } });
}
