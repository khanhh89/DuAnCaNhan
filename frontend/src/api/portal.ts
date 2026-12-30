import { api } from "./client";
import type { ApiResponse } from "./types";

export type PortalQuoteItem = {
  id: string;
  name: string;
  warrantyMonths: number;
  qty: number;
  unitPrice: number;
};

export type PortalTimelineEvent = {
  time: string;
  title: string;
  detail: string;
  actor: string;
  done: boolean;
};

export type PortalTicketDetail = {
  code: string;
  phoneLast4: string;
  customerName: string;
  deviceModel: string;
  deviceSpec: string;
  imeiMasked: string;
  issueSummary: string;
  technicianName: string;
  status: "RECEIVED" | "QUOTING" | "REPAIRING" | "COMPLETED" | "CANCELLED";
  stepIndex: number;
  slaText: string;
  estimatedHandover: string;
  quoteStatus: "NONE" | "PENDING" | "APPROVED" | "REJECTED";
  paymentStatus: "UNPAID" | "PAID";
  warrantyUntil?: string | null;
  intakeNotes: string[];
  quoteItems: PortalQuoteItem[];
  timeline: PortalTimelineEvent[];
};

export async function lookupPortalTicket(
  code: string,
  phoneLast4: string,
): Promise<PortalTicketDetail> {
  const response = await api.get<ApiResponse<PortalTicketDetail>>("/portal/tickets/lookup", {
    params: { code, phoneLast4 },
  });
  return response.data.data;
}

export type CustomerAccountProfile = {
  id: string;
  customerId: string;
  fullName: string;
  phone: string;
  email: string;
};

export async function registerCustomerAccount(input: {
  fullName: string;
  phone: string;
  email?: string;
  password: string;
}): Promise<CustomerAccountProfile> {
  const response = await api.post<ApiResponse<CustomerAccountProfile>>("/portal/register", input);
  return response.data.data;
}

export async function loginCustomerAccount(input: {
  identifier: string;
  password: string;
}): Promise<CustomerAccountProfile> {
  const response = await api.post<ApiResponse<CustomerAccountProfile>>("/portal/login", input);
  return response.data.data;
}

export async function listCustomerTickets(customerId: string): Promise<Array<{
  id: string;
  ticketCode: string;
  status: string;
  priority: string;
  receivedAt: string;
}>> {
  const response = await api.get<ApiResponse<Array<{
    id: string;
    ticketCode: string;
    status: string;
    priority: string;
    receivedAt: string;
  }>>>("/portal/my-tickets", { params: { customerId } });
  return response.data.data;
}

export async function submitQuoteDecision(
  code: string,
  phoneLast4: string,
  decision: "APPROVED" | "REJECTED",
): Promise<PortalTicketDetail> {
  const response = await api.post<ApiResponse<PortalTicketDetail>>(
    `/portal/tickets/${encodeURIComponent(code)}/quote-decision`,
    { phoneLast4, decision },
  );
  return response.data.data;
}