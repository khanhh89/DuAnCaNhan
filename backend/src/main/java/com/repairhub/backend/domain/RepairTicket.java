package com.repairhub.backend.domain;

import jakarta.persistence.*;
import com.repairhub.backend.common.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "repair_tickets")
public class RepairTicket extends BaseEntity {
    @Column(name = "ticket_code", nullable = false, unique = true)
    public String ticketCode;
    @Column(name = "branch_id", nullable = false)
    public UUID branchId;
    @Column(name = "customer_id", nullable = false)
    public UUID customerId;
    @Column(name = "device_id", nullable = false)
    public UUID deviceId;
    @Column(name = "created_by", nullable = false)
    public UUID createdBy;
    @Column(name = "technician_id")
    public UUID technicianId;
    @Column(name = "issue_description", nullable = false, columnDefinition = "text")
    public String issueDescription;
    @Column(name = "initial_condition", columnDefinition = "text")
    public String initialCondition;
    @Column(columnDefinition = "text")
    public String accessories;
    @Column(name = "device_password")
    public String devicePassword;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    public TicketStatus status = TicketStatus.RECEIVED;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    public TicketPriority priority = TicketPriority.NORMAL;
    @Column(name = "received_at", nullable = false)
    public Instant receivedAt = Instant.now();
    @Column(name = "expected_completion_at")
    public Instant expectedCompletionAt;
    @Column(name = "sla_due_at")
    public Instant slaDueAt;
    @Column(name = "sla_paused_at")
    public Instant slaPausedAt;
    @Column(name = "sla_met")
    public Boolean slaMet;
    @Column(name = "delivered_at")
    public Instant deliveredAt;
    @Column(name = "closed_at")
    public Instant closedAt;
    @Column(name = "internal_note", columnDefinition = "text")
    public String internalNote;
    @Column(name = "public_tracking_token", unique = true)
    public String publicTrackingToken;
    @Column(name = "estimated_cost", nullable = false)
    public java.math.BigDecimal estimatedCost = java.math.BigDecimal.ZERO;
    @Column(name = "final_cost", nullable = false)
    public java.math.BigDecimal finalCost = java.math.BigDecimal.ZERO;
    @Column(name = "last_activity_at", nullable = false)
    public Instant lastActivityAt = Instant.now();
    @Column(name = "is_warranty_repair", nullable = false)
    public boolean warrantyRepair = false;
    @Column(name = "before_after_verified", nullable = false)
    public boolean beforeAfterVerified = false;
    @Column(nullable = false)
    public boolean active = true;
}
