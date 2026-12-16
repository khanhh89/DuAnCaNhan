package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "part_usages")
public class PartUsage extends BaseEntity {
    @Column(name = "ticket_id", nullable = false)
    public UUID ticketId;
    @Column(name = "part_id", nullable = false)
    public UUID partId;
    @Column(nullable = false)
    public int quantity;
    @Column(name = "unit_price", nullable = false)
    public BigDecimal unitPrice;
    @Column(name = "returned_at")
    public java.time.Instant returnedAt;
}
