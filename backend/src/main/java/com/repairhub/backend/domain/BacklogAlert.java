package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "backlog_alerts")
public class BacklogAlert extends BaseEntity {
    @Column(name = "ticket_id", nullable = false)
    public UUID ticketId;
    @Column(name = "alert_type", nullable = false, length = 40)
    public String alertType;
    @Column(name = "priority_level", nullable = false, length = 20)
    public String priorityLevel;
    @Column(name = "stagnant_hours", nullable = false)
    public int stagnantHours;
    @Column(nullable = false, length = 24)
    public String status = "OPEN";
    @Column(name = "notified_at", nullable = false)
    public Instant notifiedAt = Instant.now();
    @Column(name = "resolved_at")
    public Instant resolvedAt;
}
