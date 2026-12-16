package com.repairhub.backend.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "webhook_events")
public class WebhookEvent extends BaseEntity {
    @Column(name = "event_id", nullable = false, unique = true)
    public String eventId;
    @Column(nullable = false)
    public String provider;
    @Column(nullable = false)
    public String status = "RECEIVED";
    @Column(name = "processed_at")
    public java.time.Instant processedAt;
    @Column(columnDefinition = "text")
    public String payload;
}
