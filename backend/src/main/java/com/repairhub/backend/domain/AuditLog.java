package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "audit_logs")
public class AuditLog extends BaseEntity {
    @Column(name = "actor_id")
    public UUID actorId;
    @Column(name = "actor_role", length = 32)
    public String actorRole;
    @Column(nullable = false)
    public String action;
    @Column(nullable = false)
    public String entityType;
    @Column(name = "entity_id")
    public UUID entityId;
    @Column(name = "ip_address")
    public String ipAddress;
    @Column(name = "old_value", columnDefinition = "text")
    public String oldValue;
    @Column(name = "new_value", columnDefinition = "text")
    public String newValue;
}
