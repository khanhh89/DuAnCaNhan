import { describe, expect, it } from "vitest";
import { normalizeDashboardMetrics } from "./dashboardData";

describe("normalizeDashboardMetrics", () => {
  it("uses real API metrics and never falls back to sample repair counts", () => {
    const result = normalizeDashboardMetrics({
      totalTickets: 12,
      createdInRange: 5,
      deliveredInRange: 4,
      cancelledInRange: 1,
      byStatus: { RECEIVED: 2, REPAIRING: 3 },
      slaComplianceRate: 95.5,
      averageReviewScore: 4.6,
      reviewDistribution: { 1: 0, 2: 0, 3: 1, 4: 2, 5: 4 },
      technicianKpis: [],
      warrantyCount: 3,
      reworkCount: 1,
    });

    expect(result).toEqual({
      activeTickets: 12,
      slaOnTimeRate: 95.5,
      warrantyCount: 3,
      reworkRate: 8.333333333333332,
    });
  });

  it("returns zero metrics for a missing API response instead of demo values", () => {
    expect(normalizeDashboardMetrics(undefined)).toEqual({
      activeTickets: 0,
      slaOnTimeRate: 0,
      warrantyCount: 0,
      reworkRate: 0,
    });
  });
});
