package com.repairhub.backend.common;

public record PortalTimelineItem(String fromStatus, String toStatus, java.time.Instant occurredAt, String note) {
}
