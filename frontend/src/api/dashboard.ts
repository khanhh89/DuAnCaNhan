import { apiGet, type DashboardMetrics } from "./types";

export function getDashboardMetrics(params?: { from?: string; to?: string }): Promise<DashboardMetrics> {
  return apiGet("/dashboard", { params });
}
