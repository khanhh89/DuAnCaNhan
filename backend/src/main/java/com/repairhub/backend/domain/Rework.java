package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "reworks")
public class Rework extends BaseEntity {
    @Column(name = "ticket_id", nullable = false)
    public UUID ticketId;
    @Column(name = "warranty_id")
    public UUID warrantyId;
    @Column(name = "reason", nullable = false, columnDefinition = "text")
    public String reason;
    @Column(name = "resolution", columnDefinition = "text")
    public String resolution;
    @Column(nullable = false)
    public String status = "OPEN";
}
