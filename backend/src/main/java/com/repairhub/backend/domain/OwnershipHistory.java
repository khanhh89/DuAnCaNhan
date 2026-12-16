package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "device_ownership_histories")
public class OwnershipHistory extends BaseEntity {
    @Column(name = "device_id", nullable = false)
    public UUID deviceId;
    @Column(name = "from_customer_id")
    public UUID fromCustomerId;
    @Column(name = "to_customer_id", nullable = false)
    public UUID toCustomerId;
    @Column(name = "changed_by")
    public UUID changedBy;
    @Column(columnDefinition = "text")
    public String reason;
}
