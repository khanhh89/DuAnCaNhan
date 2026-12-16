package com.repairhub.backend.common;

import java.util.*;

public record TicketView(UUID id, String ticketCode, String status, String priority, UUID customerId, UUID deviceId,
        UUID technicianId, String issueDescription, java.time.Instant receivedAt, java.time.Instant expectedCompletionAt,
        java.time.Instant slaDueAt, Boolean slaMet) {
    public static TicketView from(com.repairhub.backend.domain.RepairTicket t) {
        return new TicketView(t.id, t.ticketCode, t.status.name(), t.priority.name(), t.customerId, t.deviceId,
                t.technicianId, t.issueDescription, t.receivedAt, t.expectedCompletionAt, t.slaDueAt, t.slaMet);
    }
}
