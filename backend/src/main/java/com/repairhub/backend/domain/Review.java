package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "reviews")
public class Review extends BaseEntity {
    @Column(name = "ticket_id", nullable = false, unique = true)
    public UUID ticketId;
    @Column(nullable = false)
    public int score;
    @Column(columnDefinition = "text")
    public String comment;
    @Column(name = "feedback_tags", columnDefinition = "text")
    public String feedbackTags;
    @Column(name = "submitted_at", nullable = false)
    public java.time.Instant submittedAt = java.time.Instant.now();
}
