package com.repairhub.backend.common;

import java.util.*;

public record DashboardMetrics(long totalTickets, long createdInRange, long deliveredInRange, long cancelledInRange,
        Map<String, Long> byStatus, double slaComplianceRate, double averageReviewScore,
        Map<Integer, Long> reviewDistribution, List<Map<String, Object>> technicianKpis, long warrantyCount,
        long reworkCount) {
}
