package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "quotation_items")
public class QuotationItem extends BaseEntity {
    @Column(name = "quotation_id", nullable = false)
    public UUID quotationId;
    @Column(name = "part_id")
    public UUID partId;
    @Column(nullable = false)
    public String description;
    @Column(nullable = false)
    public int quantity;
    @Column(name = "unit_price", nullable = false)
    public BigDecimal unitPrice;
    @Column(name = "line_total", nullable = false)
    public BigDecimal lineTotal;
}
