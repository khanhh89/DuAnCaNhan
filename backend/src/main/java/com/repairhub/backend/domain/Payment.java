package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "payments")
public class Payment extends BaseEntity {
    @Column(name = "ticket_id", nullable = false)
    public UUID ticketId;
    @Column(name = "provider_reference", nullable = false, unique = true)
    public String providerReference;
    @Column(nullable = false)
    public BigDecimal amount;
    @Column(nullable = false)
    public String status;
    @Column(nullable = false)
    public String provider;
    @Column(name = "paid_at")
    public Instant paidAt;
}
