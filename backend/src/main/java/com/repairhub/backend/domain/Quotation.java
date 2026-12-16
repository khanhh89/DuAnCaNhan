package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "quotations")
public class Quotation extends BaseEntity {
    @Column(name = "ticket_id", nullable = false)
    public UUID ticketId;
    @Column(nullable = false)
    public int version;
    @Column(nullable = false)
    public String status;
    @Column(name = "labor_amount", nullable = false)
    public BigDecimal laborAmount = BigDecimal.ZERO;
    @Column(name = "discount_amount", nullable = false)
    public BigDecimal discountAmount = BigDecimal.ZERO;
    @Column(name = "total_amount", nullable = false)
    public BigDecimal totalAmount = BigDecimal.ZERO;
    @Column(columnDefinition = "text")
    public String note;
    @Column(name = "created_by")
    public UUID createdBy;
    @Column(name = "responded_at")
    public Instant respondedAt;
}
