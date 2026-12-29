package com.repairhub.backend.domain;

import jakarta.persistence.*;
import com.repairhub.backend.common.TicketPriority;
import java.util.UUID;

@Entity
@Table(name = "sla_policies")
public class SlaPolicy extends BaseEntity {
    @Column(name = "branch_id")
    public UUID branchId;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    public TicketPriority priority;
    @Column(name = "target_minutes", nullable = false)
    public int targetMinutes;
    @Column(name = "warning_threshold_percent", nullable = false)
    public int warningThresholdPercent = 80;
    @Column(nullable = false)
    public boolean active = true;
}
