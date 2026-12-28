import type { AxiosRequestConfig, AxiosResponse } from "axios";
import { api } from "./client";

export type ApiResponse<T> = {
  success: boolean;
  data: T;
  message: string | null;
};

export async function unwrapApiResponse<T>(
  request: Promise<AxiosResponse<ApiResponse<T>>>,
): Promise<T> {
  const response = await request;
  if (!response.data.success) {
    throw new Error(response.data.message ?? "Yêu cầu không thành công.");
  }
  return response.data.data;
}

export function apiGet<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  return unwrapApiResponse(api.get<ApiResponse<T>>(url, config));
}

export function apiPost<T>(
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  return unwrapApiResponse(api.post<ApiResponse<T>>(url, body, config));
}

export function apiPut<T>(url: string, body: unknown): Promise<T> {
  return unwrapApiResponse(api.put<ApiResponse<T>>(url, body));
}

export function apiPatch<T>(
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  return unwrapApiResponse(api.patch<ApiResponse<T>>(url, body, config));
}

export function apiDelete<T = void>(url: string): Promise<T> {
  return unwrapApiResponse(api.delete<ApiResponse<T>>(url));
}

export type EntityId = string;

export type UserProfile = {
  id: EntityId;
  fullName: string;
  email: string;
  role: "ADMIN" | "MANAGER" | "RECEPTIONIST" | "TECHNICIAN";
  phone?: string | null;
  branchId?: EntityId | null;
  status?: "ACTIVE" | "LOCKED" | "DISABLED";
};

export type Customer = {
  id: EntityId;
  fullName: string;
  phone: string;
  email?: string | null;
  address?: string | null;
  note?: string | null;
};

export type Device = {
  id: EntityId;
  customerId: EntityId;
  imei?: string | null;
  serialNumber?: string | null;
  brand?: string | null;
  model?: string | null;
  color?: string | null;
  deviceType?: string | null;
  conditionNote?: string | null;
};

export type Branch = {
  id: EntityId;
  name: string;
  code: string;
  address?: string | null;
  phone?: string | null;
  active?: boolean;
};

export type TicketStatus =
  | "RECEIVED"
  | "INSPECTING"
  | "QUOTED"
  | "WAITING_CONFIRMATION"
  | "REPAIRING"
  | "QA_CHECKING"
  | "COMPLETED"
  | "DELIVERED"
  | "ON_HOLD"
  | "CANCELLED";

export type TicketView = {
  id: EntityId;
  ticketCode: string;
  status: TicketStatus;
  priority: "LOW" | "NORMAL" | "HIGH" | "URGENT";
  customerId: EntityId;
  deviceId: EntityId;
  technicianId?: EntityId | null;
  issueDescription?: string;
  receivedAt: string;
  expectedCompletionAt?: string | null;
  slaDueAt?: string | null;
  slaMet?: boolean | null;
};

export type TicketInput = {
  customerId: EntityId;
  deviceId: EntityId;
  issueDescription: string;
  initialCondition?: string;
  accessories?: string;
  devicePassword?: string;
  priority?: TicketView["priority"];
  expectedCompletionAt?: string;
  evidences: EvidenceInput[];
};

export type EvidenceInput = {
  phase: "INTAKE" | "REPAIR" | "HANDOVER";
  objectKey: string;
  contentType?: string;
  sha256?: string;
  description?: string;
};

export type TicketEvidence = EvidenceInput & {
  id: EntityId;
  ticketId: EntityId;
  capturedAt: string;
};

export type TicketTimelineItem = {
  id: EntityId;
  ticketId: EntityId;
  fromStatus?: TicketStatus | null;
  toStatus: TicketStatus;
  note?: string | null;
  occurredAt: string;
};

export type QuotationItem = {
  id: EntityId;
  partId?: EntityId | null;
  description: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type Quotation = {
  id: EntityId;
  ticketId: EntityId;
  version: number;
  status: "DRAFT" | "SENT" | "APPROVED" | "REJECTED" | "SUPERSEDED";
  laborAmount: number;
  discountAmount: number;
  totalAmount: number;
  note?: string | null;
  items?: QuotationItem[];
};

export type Part = {
  id: EntityId;
  sku: string;
  name: string;
  compatibleModel?: string | null;
  unit?: string | null;
  unitPrice: number;
  stockQuantity: number;
  warrantyMonths: number;
};

export type PartUsage = {
  id: EntityId;
  ticketId: EntityId;
  partId: EntityId;
  quantity: number;
  unitPrice: number;
  returnedAt?: string | null;
};

export type Warranty = {
  id: EntityId;
  warrantyCode: string;
  deviceId: EntityId;
  ticketId: EntityId;
  status: string;
  startDate: string;
  endDate: string;
  note?: string | null;
};

export type PortalWarranty = {
  warrantyCode: string;
  deviceId: EntityId;
  status: string;
  startDate: string;
  endDate: string;
};

export type WarrantyClaim = {
  id: EntityId;
  warrantyId: EntityId;
  ticketId?: EntityId | null;
  receivedAt: string;
  resolvedAt?: string | null;
  issueDescription: string;
  status: string;
  resolution?: string | null;
  pausedDays: number;
};

export type AuditLog = {
  id: EntityId;
  actorId?: EntityId | null;
  action: string;
  entityType: string;
  entityId?: EntityId | null;
  createdAt: string;
  oldValue?: string | null;
  newValue?: string | null;
};

export type Notification = {
  id: EntityId;
  eventType: string;
  title: string;
  content?: string | null;
  targetUrl?: string | null;
  referenceId?: EntityId | null;
  read: boolean;
  readAt?: string | null;
  createdAt: string;
};

export type SlaPolicy = {
  id: EntityId;
  branchId?: EntityId | null;
  priority: TicketView["priority"];
  targetMinutes: number;
  active: boolean;
};

export type DashboardMetrics = {
  totalTickets: number;
  createdInRange: number;
  deliveredInRange: number;
  cancelledInRange: number;
  byStatus: Record<string, number>;
  slaComplianceRate: number;
  averageReviewScore: number;
  reviewDistribution: Record<number, number>;
  technicianKpis: Array<Record<string, string | number>>;
  warrantyCount: number;
  reworkCount: number;
};

export type PortalLookup = {
  ticketCode: string;
  phoneLast4: string;
};

export type PortalTicketView = {
  ticketCode: string;
  status: TicketStatus;
  priority: TicketView["priority"];
  brand?: string | null;
  model?: string | null;
  maskedIdentifier: string;
  receivedAt: string;
  expectedCompletionAt?: string | null;
  timeline: Array<{
    fromStatus?: string | null;
    toStatus: string;
    occurredAt: string;
    note?: string | null;
  }>;
  evidence: Array<{
    phase: string;
    imageUrl: string;
    capturedAt: string;
    description?: string | null;
  }>;
  quotations: Array<{
    version: number;
    status: Quotation["status"];
    totalAmount: number;
    note?: string | null;
  }>;
};

export type CustomerHistoryView = {
  tickets: TicketView[];
  warranties: Warranty[];
};

export type DeviceJourney = {
  deviceId: EntityId;
  journey: Array<{
    ticket: TicketView;
    timeline: TicketTimelineItem[];
    evidence: TicketEvidence[];
  }>;
};
