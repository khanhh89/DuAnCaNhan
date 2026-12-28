import { api } from "./client";
import type { ApiResponse } from "./types";

export type DashboardRange = "TODAY" | "WEEK" | "MONTH";

export type DashboardKpiSummary = {
  ticketsReceived: number;
  ticketsTrend: string;
  ticketsSubtext: string;
  slaComplianceRate: number;
  slaTrend: string;
  slaSubtext: string;
  acceptedRevenue: number;
  revenueTrend: string;
  revenueSubtext: string;
  onlineTechnicians: number;
  totalTechnicians: number;
  technicianUtilization: string;
  technicianSubtext: string;
};

export type TrafficPoint = {
  label: string;
  tiepNhan: number;
  hoanTat: number;
};

export type StatusDistributionItem = {
  name: string;
  value: number;
  color: string;
};

export type ActiveSlaTicket = {
  code: string;
  device: string;
  tech: string;
  priority: "URGENT" | "HIGH" | "NORMAL" | "LOW";
  progress: number;
  sla: string;
};

export type DashboardOverviewData = {
  kpis: DashboardKpiSummary;
  traffic: TrafficPoint[];
  statusDistribution: StatusDistributionItem[];
  activeTickets: ActiveSlaTicket[];
};

export type BackendDashboardMetrics = {
  totalTickets: number;
  createdInRange: number;
  deliveredInRange: number;
  cancelledInRange: number;
  byStatus: Record<string, number>;
  slaComplianceRate: number;
  averageReviewScore: number;
  reviewDistribution: Record<number, number>;
  technicianKpis: Array<{
    technicianId: string;
    name: string;
    assigned: number;
    delivered: number;
    slaRate: number;
  }>;
  warrantyCount: number;
  reworkCount: number;
};

export async function fetchDashboardMetrics(
  from?: string,
  to?: string,
): Promise<BackendDashboardMetrics> {
  const response = await api.get<ApiResponse<BackendDashboardMetrics>>(
    "/dashboard",
    { params: { ...(from ? { from } : {}), ...(to ? { to } : {}) } },
  );
  return response.data.data;
}

export async function fetchDashboardOverview(
  range: DashboardRange,
): Promise<DashboardOverviewData> {
  const response = await api.get<ApiResponse<DashboardOverviewData>>(
    "/dashboard/overview",
    { params: { range } },
  );
  return response.data.data;
}