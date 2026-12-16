package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "ticket_evidences")
public class TicketEvidence extends BaseEntity {
    @Column(name = "ticket_id", nullable = false)
    public UUID ticketId;
    @Column(nullable = false, length = 20)
    public String phase;
    @Column(name = "object_key", nullable = false)
    public String objectKey;
    @Column(name = "content_type")
    public String contentType;
    @Column(name = "sha256")
    public String sha256;
    @Column(name = "captured_at", nullable = false)
    public Instant capturedAt = Instant.now();
    @Column(name = "uploaded_by")
    public UUID uploadedBy;
    @Column(columnDefinition = "text")
    public String description;
}
