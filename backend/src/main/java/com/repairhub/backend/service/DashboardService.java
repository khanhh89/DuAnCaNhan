package com.repairhub.backend.service;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.*;
import com.repairhub.backend.repository.*;
import org.springframework.stereotype.Service;
import java.time.*;
import java.util.*;

@Service
public class DashboardService {
    private final TicketService tickets;
    private final UserRepository users;
    private final ReviewRepository reviews;
    private final WarrantyRepository warranties;
    private final ReworkRepository reworks;

    public DashboardService(TicketService t, UserRepository u, ReviewRepository r, WarrantyRepository w,
            ReworkRepository rw) {
        tickets = t;
        users = u;
        reviews = r;
        warranties = w;
        reworks = rw;
    }

    public DashboardMetrics metrics(LocalDate from, LocalDate to, UUID actorId) {
        LocalDate start = from == null ? LocalDate.now().withDayOfMonth(1) : from;
        LocalDate end = to == null ? LocalDate.now() : to;
        if (end.isBefore(start))
            throw DomainException.bad("End date must be on or after start date");
        Instant lo = start.atStartOfDay(ZoneId.systemDefault()).toInstant(),
                hi = end.plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant();
        User actor = users.findById(actorId).orElseThrow(() -> DomainException.notFound("User"));
        List<RepairTicket> all = tickets.listVisible(actorId);
        Set<UUID> visibleTicketIds = new HashSet<>();
        all.forEach(ticket -> visibleTicketIds.add(ticket.id));
        List<RepairTicket> range = all.stream().filter(t -> !t.receivedAt.isBefore(lo) && t.receivedAt.isBefore(hi))
                .toList();
        Map<String, Long> by = new LinkedHashMap<>();
        for (TicketStatus s : TicketStatus.values())
            by.put(s.name(), all.stream().filter(t -> t.status == s).count());
        List<RepairTicket> delivered = all.stream()
                .filter(t -> t.deliveredAt != null && !t.deliveredAt.isBefore(lo) && t.deliveredAt.isBefore(hi))
                .toList();
        long met = delivered.stream().filter(t -> Boolean.TRUE.equals(t.slaMet)).count();
        List<Review> rs = reviews.findAll().stream()
                .filter(review -> visibleTicketIds.contains(review.ticketId))
                .filter(review -> !review.submittedAt.isBefore(lo) && review.submittedAt.isBefore(hi))
                .toList();
        Map<Integer, Long> dist = new TreeMap<>();
        for (int i = 1; i <= 5; i++) {
            final int score = i;
            dist.put(i, rs.stream().filter(r -> r.score == score).count());
        }
        double avg = rs.isEmpty() ? 0 : rs.stream().mapToInt(r -> r.score).average().orElse(0);
        List<Map<String, Object>> kpis = new ArrayList<>();
        for (User u : users.findByDeletedAtIsNullOrderByFullNameAsc())
            if (u.role == UserRole.TECHNICIAN && (actor.role == UserRole.ADMIN
                    || actor.role == UserRole.TECHNICIAN && actor.id.equals(u.id)
                    || actor.role != UserRole.TECHNICIAN && Objects.equals(actor.branchId, u.branchId))) {
                List<RepairTicket> assigned = all.stream().filter(t -> u.id.equals(t.technicianId)).toList();
                long complete = assigned.stream().filter(t -> t.status == TicketStatus.DELIVERED).count();
                long ontime = assigned.stream()
                        .filter(t -> t.status == TicketStatus.DELIVERED && Boolean.TRUE.equals(t.slaMet)).count();
                kpis.add(Map.of("technicianId", u.id, "name", u.fullName, "assigned", assigned.size(), "delivered",
                        complete, "slaRate", complete == 0 ? 0.0 : 100.0 * ontime / complete));
            }
            long warrantyCount = warranties.findAll().stream().filter(warranty -> visibleTicketIds.contains(warranty.ticketId))
                    .count();
            long reworkCount = reworks.findAll().stream()
                    .filter(rework -> visibleTicketIds.contains(rework.ticketId))
                    .filter(rework -> !rework.createdAt.isBefore(lo) && rework.createdAt.isBefore(hi))
                    .count();
        return new DashboardMetrics(all.size(), range.size(), delivered.size(),
                    all.stream().filter(t -> t.status == TicketStatus.CANCELLED && t.closedAt != null
                            && !t.closedAt.isBefore(lo) && t.closedAt.isBefore(hi)).count(), by,
                    delivered.isEmpty() ? 0.0 : 100.0 * met / delivered.size(), avg, dist, kpis, warrantyCount,
                    reworkCount);
    }

}
