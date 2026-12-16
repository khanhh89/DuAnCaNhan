package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "ticket_status_histories")
public class TicketStatusHistory extends BaseEntity {
    @Column(name = "ticket_id", nullable = false)
    public UUID ticketId;
    @Column(name = "from_status")
    public String fromStatus;
    @Column(name = "to_status", nullable = false)
    public String toStatus;
    @Column(name = "actor_id")
    public UUID actorId;
    @Column(columnDefinition = "text")
    public String note;
    @Column(name = "occurred_at", nullable = false)
    public Instant occurredAt = Instant.now();
}
