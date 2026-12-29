package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "ticket_notes")
public class TicketNote extends BaseEntity {
    @Column(name = "ticket_id", nullable = false)
    public UUID ticketId;
    @Column(name = "author_id")
    public UUID authorId;
    @Column(name = "note_type", nullable = false, length = 24)
    public String noteType;
    @Column(nullable = false, columnDefinition = "text")
    public String content;
}
