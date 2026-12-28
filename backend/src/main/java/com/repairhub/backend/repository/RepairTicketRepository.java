package com.repairhub.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.repairhub.backend.domain.RepairTicket;
import com.repairhub.backend.common.TicketStatus;
import java.util.*;
import java.time.Instant;

public interface RepairTicketRepository extends JpaRepository<RepairTicket, UUID> {
    Optional<RepairTicket> findByTicketCode(String code);

    Optional<RepairTicket> findByPublicTrackingToken(String token);

    List<RepairTicket> findByDeviceIdAndActiveTrue(UUID deviceId);

    List<RepairTicket> findByTechnicianIdAndActiveTrue(UUID technicianId);

    List<RepairTicket> findByStatusIn(List<TicketStatus> statuses);

    List<RepairTicket> findByReceivedAtBetween(Instant start, Instant end);
}
