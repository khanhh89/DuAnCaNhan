import { apiGet, apiPatch, apiPost, type EntityId, type PortalWarranty, type Warranty, type WarrantyClaim } from "./types";

export function listWarranties(deviceId: EntityId): Promise<Warranty[]> {
  return apiGet("/warranties", { params: { deviceId } });
}

export function lookupWarranties(identifier: string): Promise<PortalWarranty[]> {
  return apiGet("/portal/warranty", { params: { identifier } });
}

export function updateWarranty(
  id: EntityId,
  input: { status?: string; endDate?: string; reason: string },
): Promise<Warranty> {
  return apiPatch(`/warranties/${id}`, null, { params: input });
}

export function createWarrantyClaim(
  id: EntityId,
  issue: string,
  ticketId?: EntityId,
): Promise<WarrantyClaim> {
  return apiPost(`/warranties/${id}/claims`, null, {
    params: { issue, ticketId },
  });
}

export function listWarrantyClaims(id: EntityId): Promise<WarrantyClaim[]> {
  return apiGet(`/warranties/${id}/claims`);
}

export function resolveWarrantyClaim(id: EntityId, resolution: string): Promise<WarrantyClaim> {
  return apiPatch(`/warranties/claims/${id}/resolve`, null, {
    params: { resolution },
  });
}
