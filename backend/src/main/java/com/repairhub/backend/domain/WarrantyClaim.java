package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "warranty_claims")
public class WarrantyClaim extends BaseEntity {
    @Column(name = "warranty_id", nullable = false)
    public UUID warrantyId;
    @Column(name = "ticket_id")
    public UUID ticketId;
    @Column(name = "received_at", nullable = false)
    public LocalDateTime receivedAt = LocalDateTime.now();
    @Column(name = "resolved_at")
    public LocalDateTime resolvedAt;
    @Column(name = "issue_description", nullable = false, columnDefinition = "text")
    public String issueDescription;
    @Column(columnDefinition = "text")
    public String resolution;
    @Column(name = "paused_days", nullable = false)
    public int pausedDays;
    @Column(nullable = false)
    public String status = "OPEN";
}
