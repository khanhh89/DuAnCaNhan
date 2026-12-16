package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "commissions")
public class Commission extends BaseEntity {
    @Column(name = "ticket_id", nullable = false, unique = true)
    public UUID ticketId;
    @Column(name = "technician_id", nullable = false)
    public UUID technicianId;
    @Column(name = "payment_id")
    public UUID paymentId;
    @Column(nullable = false)
    public BigDecimal amount = BigDecimal.ZERO;
    @Column(nullable = false)
    public String status = "PENDING";
}
