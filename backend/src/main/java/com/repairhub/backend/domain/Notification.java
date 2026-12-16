package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "notifications")
public class Notification extends BaseEntity {
    @Column(name = "recipient_user_id", nullable = false)
    public UUID recipientUserId;
    @Column(nullable = false)
    public String eventType;
    @Column(nullable = false)
    public String title;
    @Column(columnDefinition = "text")
    public String content;
    @Column(name = "target_url")
    public String targetUrl;
    @Column(name = "reference_id")
    public UUID referenceId;
    @Column(name = "is_read", nullable = false)
    public boolean read;
    @Column(name = "read_at")
    public java.time.Instant readAt;
}
