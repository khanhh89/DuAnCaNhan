package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "parts")
public class Part extends BaseEntity {
    @Column(nullable = false, unique = true)
    public String sku;
    @Column(nullable = false)
    public String name;
    public String compatibleModel;
    @Column(nullable = false)
    public String unit = "unit";
    @Column(nullable = false)
    public BigDecimal unitPrice = BigDecimal.ZERO;
    @Column(nullable = false)
    public int stockQuantity;
    @Column(name = "min_stock_quantity", nullable = false)
    public int minStockQuantity = 5;
    @Column(nullable = false)
    public int warrantyMonths;
    @Column(nullable = false)
    public boolean active = true;
}
