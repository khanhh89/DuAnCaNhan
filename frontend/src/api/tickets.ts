import { apiGet, apiPost, type DeviceJourney, type EntityId, type EvidenceInput, type PartUsage, type Quotation, type TicketEvidence, type TicketInput, type TicketStatus, type TicketTimelineItem, type TicketView } from "./types";

export function createTicket(input: TicketInput): Promise<TicketView> {
  return apiPost("/tickets", input);
}

export function listTickets(params?: { status?: TicketStatus; q?: string }): Promise<TicketView[]> {
  return apiGet("/tickets", { params });
}

export function getTicket(id: EntityId): Promise<TicketView> {
  return apiGet(`/tickets/${id}`);
}

export function transitionTicket(
  id: EntityId,
  status: TicketStatus,
  note?: string,
): Promise<TicketView> {
  return apiPost(`/tickets/${id}/transition`, { status, note });
}

export function assignTicket(
  id: EntityId,
  technicianId: EntityId,
  reason: string,
): Promise<TicketView> {
  return apiPost(`/tickets/${id}/assignment`, { technicianId, reason });
}

export function listTicketEvidence(id: EntityId): Promise<TicketEvidence[]> {
  return apiGet(`/tickets/${id}/evidence`);
}

export function persistEvidence(id: EntityId, input: EvidenceInput): Promise<TicketEvidence> {
  return apiPost(`/tickets/${id}/evidence`, input);
}

export function getTicketTimeline(id: EntityId): Promise<TicketTimelineItem[]> {
  return apiGet(`/tickets/${id}/timeline`);
}

export function listTicketQuotes(id: EntityId): Promise<Quotation[]> {
  return apiGet(`/tickets/${id}/quotations`);
}

export function listTicketPartUsages(id: EntityId): Promise<PartUsage[]> {
  return apiGet(`/tickets/${id}/parts`);
}

export type QuoteInput = {
  laborAmount: number;
  discountAmount: number;
  note?: string;
  items: Array<{
    partId?: EntityId;
    description: string;
    quantity: number;
    unitPrice: number;
  }>;
};

export function createQuotation(id: EntityId, input: QuoteInput): Promise<Quotation> {
  return apiPost(`/tickets/${id}/quotations`, input);
}

export function listTicketPayments(id: EntityId): Promise<Array<Record<string, unknown>>> {
  return apiGet(`/tickets/${id}/payments`);
}

export function getDeviceJourney(deviceId: EntityId): Promise<DeviceJourney> {
  return apiGet(`/devices/${deviceId}/journey`);
}

