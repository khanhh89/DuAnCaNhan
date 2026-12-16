package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "warranties")
public class Warranty extends BaseEntity {
    @Column(name = "warranty_code", nullable = false, unique = true)
    public String warrantyCode;
    @Column(name = "ticket_id", nullable = false)
    public UUID ticketId;
    @Column(name = "device_id", nullable = false)
    public UUID deviceId;
    @Column(name = "customer_id", nullable = false)
    public UUID customerId;
    @Column(name = "start_date", nullable = false)
    public LocalDate startDate;
    @Column(name = "end_date", nullable = false)
    public LocalDate endDate;
    @Column(nullable = false)
    public String status = "ACTIVE";
    @Column(columnDefinition = "text")
    public String note;
}
