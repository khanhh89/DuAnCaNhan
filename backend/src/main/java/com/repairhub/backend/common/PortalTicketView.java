package com.repairhub.backend.common;

import java.util.*;

public record PortalTicketView(String ticketCode, String status, String priority, String brand, String model,
        String maskedIdentifier, java.time.Instant receivedAt, java.time.Instant expectedCompletionAt,
        List<PortalTimelineItem> timeline, List<PortalEvidenceItem> evidence, List<PortalQuoteItem> quotations) {
}
