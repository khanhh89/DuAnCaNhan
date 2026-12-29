package com.repairhub.backend.repository;

import com.repairhub.backend.domain.BacklogAlert;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface BacklogAlertRepository extends JpaRepository<BacklogAlert, UUID> {
    List<BacklogAlert> findByStatusOrderByNotifiedAtDesc(String status);
    List<BacklogAlert> findByTicketIdAndStatus(UUID ticketId, String status);
    Optional<BacklogAlert> findFirstByTicketIdAndAlertTypeAndNotifiedAtAfter(UUID ticketId, String alertType, Instant after);
}
