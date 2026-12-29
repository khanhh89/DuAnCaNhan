package com.repairhub.backend.repository;

import com.repairhub.backend.domain.TicketNote;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface TicketNoteRepository extends JpaRepository<TicketNote, UUID> {
    List<TicketNote> findByTicketIdOrderByCreatedAtAsc(UUID ticketId);
    boolean existsByTicketIdAndNoteType(UUID ticketId, String noteType);
}
