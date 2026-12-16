export type DashboardApiMetrics = {
  totalTickets?: number;
  createdInRange?: number;
  deliveredInRange?: number;
  cancelledInRange?: number;
  byStatus?: Record<string, number>;
  slaComplianceRate?: number;
  averageReviewScore?: number;
  reviewDistribution?: Record<number, number>;
  technicianKpis?: Array<Record<string, string | number>>;
  warrantyCount?: number;
  reworkCount?: number;
};

export type DashboardViewMetrics = {
  activeTickets: number;
  slaOnTimeRate: number;
  warrantyCount: number;
  reworkRate: number;
};

export function normalizeDashboardMetrics(
  metrics: DashboardApiMetrics | undefined,
): DashboardViewMetrics {
  if (!metrics) {
    return {
      activeTickets: 0,
      slaOnTimeRate: 0,
      warrantyCount: 0,
      reworkRate: 0,
    };
  }

  const activeTickets = Number.isFinite(metrics.totalTickets) ? Number(metrics.totalTickets) : 0;
  const reworkCount = Number.isFinite(metrics.reworkCount) ? Number(metrics.reworkCount) : 0;

  return {
    activeTickets,
    slaOnTimeRate: Number.isFinite(metrics.slaComplianceRate)
      ? Number(metrics.slaComplianceRate)
      : 0,
    warrantyCount: Number.isFinite(metrics.warrantyCount)
      ? Number(metrics.warrantyCount)
      : 0,
    reworkRate: activeTickets === 0 ? 0 : (reworkCount / activeTickets) * 100,
  };
}
