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
    private final BacklogAlertRepository backlogAlerts;
    private final NotificationService notifications;

    public MonitoringScheduler(RepairTicketRepository t, UserRepository u, NotificationRepository nr,
            BacklogAlertRepository ba, NotificationService n) {
        tickets = t;
        users = u;
        notificationRepo = nr;
        backlogAlerts = ba;
        notifications = n;
    }

    @Scheduled(fixedDelayString = "${app.monitoring.interval-ms:60000}")
    public void scan() {
        Instant now = Instant.now();
        List<User> staff = users.findByDeletedAtIsNullOrderByFullNameAsc();
        for (RepairTicket t : tickets.findAll()) {
            if (t.status == TicketStatus.DELIVERED || t.status == TicketStatus.CANCELLED)
                continue;
            if (t.status != TicketStatus.WAITING_CONFIRMATION && t.status != TicketStatus.ON_HOLD && t.slaDueAt != null) {
                Duration left = Duration.between(now, t.slaDueAt);
                if (left.isNegative())
                    alert(t, staff, "SLA_OVERDUE", "SLA deadline passed",
                            "Ticket is overdue by " + Duration.ofSeconds(-left.getSeconds()).toHours() + " hours");
                else if (left.toHours() <= 4)
                    alert(t, staff, "SLA_DUE_SOON", "SLA deadline approaching",
                            "Ticket is due in " + Math.max(1, left.toHours()) + " hours");
            }
            Instant ref = t.lastActivityAt != null ? t.lastActivityAt : (t.updatedAt != null ? t.updatedAt : t.receivedAt);
            long stagnantHours = Duration.between(ref, now).toHours();
            if (t.status == TicketStatus.RECEIVED && t.technicianId == null && stagnantHours >= 4) {
                recordBacklog(t, staff, "UNASSIGNED_OVERDUE", "HIGH", (int) stagnantHours,
                        "Ticket unassigned for " + stagnantHours + " hours");
            } else if ((t.status == TicketStatus.INSPECTING || t.status == TicketStatus.REPAIRING) && stagnantHours >= 24) {
                recordBacklog(t, staff, "IN_PROGRESS_STAGNANT", "HIGH", (int) stagnantHours,
                        "Ticket stagnant in " + t.status + " for " + stagnantHours + " hours");
            } else if (t.status == TicketStatus.WAITING_CONFIRMATION && stagnantHours >= 48) {
                recordBacklog(t, staff, "QUOTE_TIMEOUT", "MEDIUM", (int) stagnantHours,
                        "Waiting customer confirmation for " + stagnantHours + " hours");
            } else if (t.status == TicketStatus.COMPLETED && stagnantHours >= 120) {
                recordBacklog(t, staff, "UNCLAIMED_COMPLETED", "CRITICAL", (int) stagnantHours,
                        "Completed device unclaimed for " + stagnantHours + " hours");
            }
        }
    }

    private void recordBacklog(RepairTicket t, List<User> staff, String alertType, String priorityLevel,
            int stagnantHours, String body) {
        Instant now = Instant.now();
        Instant cooldown = now.minus(Duration.ofHours(24));
        if (backlogAlerts.findFirstByTicketIdAndAlertTypeAndNotifiedAtAfter(t.id, alertType, cooldown).isPresent())
            return;
        BacklogAlert ba = new BacklogAlert();
        ba.ticketId = t.id;
        ba.alertType = alertType;
        ba.priorityLevel = priorityLevel;
        ba.stagnantHours = stagnantHours;
        ba.status = "OPEN";
        ba.notifiedAt = now;
        backlogAlerts.save(ba);
        alert(t, staff, alertType, "Backlog alert: " + t.ticketCode, body);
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
