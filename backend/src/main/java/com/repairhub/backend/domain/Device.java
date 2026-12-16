package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "devices")
public class Device extends BaseEntity {
    @Column(name = "customer_id", nullable = false)
    public UUID customerId;
    public String imei;
    @Column(name = "serial_number")
    public String serialNumber;
    public String brand;
    public String model;
    public String color;
    @Column(name = "device_type")
    public String deviceType;
    @Column(name = "condition_note", columnDefinition = "text")
    public String conditionNote;
    @Column(nullable = false)
    public boolean active = true;
}
