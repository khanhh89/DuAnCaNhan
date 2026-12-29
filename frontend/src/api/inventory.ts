import { apiDelete, apiGet, apiPost, apiPut, type EntityId, type Part, type PartUsage } from "./types";

export type PartInput = {
  sku: string;
  name: string;
  compatibleModel?: string;
  unit?: string;
  unitPrice: number;
  stockQuantity: number;
  warrantyMonths: number;
};

export function listParts(): Promise<Part[]> {
  return apiGet("/parts");
}

export function createPart(input: PartInput): Promise<Part> {
  return apiPost("/parts", input);
}

export function updatePart(id: EntityId, input: Partial<Omit<PartInput, "sku" | "stockQuantity">>): Promise<Part> {
  return apiPut(`/parts/${id}`, input);
}

export function deletePart(id: EntityId): Promise<void> {
  return apiDelete(`/parts/${id}`);
}

export function receiveStock(id: EntityId, quantity: number, reason: string): Promise<Part> {
  return apiPost(`/parts/${id}/stock`, { quantity, reason });
}

export function usePart(ticketId: EntityId, partId: EntityId, quantity: number): Promise<PartUsage> {
  return apiPost(`/tickets/${ticketId}/parts`, { partId, quantity });
}

export function returnPart(usageId: EntityId): Promise<void> {
  return apiPost(`/part-usages/${usageId}/return`);
}
