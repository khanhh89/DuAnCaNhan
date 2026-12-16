package com.repairhub.backend.service;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.*;
import com.repairhub.backend.repository.*;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.*;
import java.util.*;

@Component
public class MonitoringScheduler {
    private final RepairTicketRepository tickets;
    private final UserRepository users;
    private final NotificationRepository notificationRepo;
    private final NotificationService notifications;

    public MonitoringScheduler(RepairTicketRepository t, UserRepository u, NotificationRepository nr,
            NotificationService n) {
        tickets = t;
        users = u;
        notificationRepo = nr;
        notifications = n;
    }

    @Scheduled(fixedDelayString = "${app.monitoring.interval-ms:60000}")
    public void scan() {
        Instant now = Instant.now();
        List<User> staff = users.findByDeletedAtIsNullOrderByFullNameAsc();
        for (RepairTicket t : tickets.findAll()) {
            if (t.status == TicketStatus.DELIVERED || t.status == TicketStatus.CANCELLED
                    || t.status == TicketStatus.WAITING_CONFIRMATION)
                continue;
            if (t.slaDueAt != null) {
                Duration left = Duration.between(now, t.slaDueAt);
                if (left.isNegative())
                    alert(t, staff, "SLA_OVERDUE", "SLA deadline passed",
                            "Ticket is overdue by " + Duration.ofSeconds(-left.getSeconds()).toHours() + " hours");
                else if (left.toHours() <= 4)
                    alert(t, staff, "SLA_DUE_SOON", "SLA deadline approaching",
                            "Ticket is due in " + Math.max(1, left.toHours()) + " hours");
            }
            if (t.updatedAt != null && t.updatedAt.isBefore(now.minus(Duration.ofHours(48))))
                alert(t, staff, "STALE_TICKET", "Ticket is stalled",
                        "No update for at least 48 hours; status: " + t.status);
        }
    }

    private void alert(RepairTicket t, List<User> staff, String type, String title, String body) {
        Instant cooldown = Instant.now().minus(Duration.ofHours(24));
        if (notificationRepo.findFirstByReferenceIdAndEventTypeAndCreatedAtAfter(t.id, type, cooldown).isPresent())
            return;
        if (t.technicianId != null)
            notifications.create(t.technicianId, type, title, body, t.id);
        staff.stream().filter(u -> u.role == UserRole.MANAGER && u.status == AccountStatus.ACTIVE)
                .forEach(u -> notifications.create(u.id, type, title, body, t.id));
    }
}
