package com.repairhub.backend.service;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.*;
import com.repairhub.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.*;
import java.util.*;

@Service
public class WarrantyService {
    private final WarrantyRepository warranties;
    private final WarrantyClaimRepository claims;
    private final AuditService audit;
    private final TicketService tickets;

    public WarrantyService(WarrantyRepository w, WarrantyClaimRepository c, AuditService a, TicketService t) {
        warranties = w;
        claims = c;
        audit = a;
        tickets = t;
    }

    @Transactional
    public Warranty update(UUID id, String status, LocalDate end, String reason, UUID actor) {
        Warranty w = visibleWarranty(id, actor);
        if (end != null && end.isBefore(w.startDate))
            throw DomainException.bad("Warranty end date cannot be before start date");
        if (reason == null || reason.trim().isEmpty())
            throw DomainException.bad("A reason is required for warranty changes");
        String old = w.status;
        if (end != null)
            w.endDate = end;
        if (status != null) {
            if (!Set.of("ACTIVE", "VOIDED", "EXPIRED").contains(status.toUpperCase(Locale.ROOT)))
                throw DomainException.bad("Invalid warranty status");
            w.status = status.toUpperCase(Locale.ROOT);
        }
        w.note = (w.note == null ? "" : w.note + "\n") + Instant.now() + " " + reason;
        warranties.save(w);
        audit.record(actor, "WARRANTY_UPDATE", "WARRANTY", id, old,
                Map.of("status", w.status, "endDate", w.endDate, "reason", reason), null);
        return w;
    }

    @Transactional
    public WarrantyClaim createClaim(UUID warrantyId, String issue, UUID ticketId, UUID actor) {
        Warranty w = visibleWarranty(warrantyId, actor);
        if (!w.status.equals("ACTIVE") || w.endDate.isBefore(LocalDate.now()))
            throw DomainException.conflict("Warranty is not active");
        if (issue == null || issue.trim().length() < 5)
            throw DomainException.bad("Claim details must contain at least 5 characters");
        if (ticketId != null && !tickets.getVisible(ticketId, actor).deviceId.equals(w.deviceId))
            throw DomainException.bad("Claim ticket must belong to the warranty device");
        WarrantyClaim c = new WarrantyClaim();
        c.warrantyId = w.id;
        c.ticketId = ticketId;
        c.issueDescription = issue;
        claims.save(c);
        audit.record(actor, "WARRANTY_CLAIM_OPENED", "WARRANTY_CLAIM", c.id, null, c, null);
        return c;
    }

    @Transactional
    public WarrantyClaim resolveClaim(UUID claimId, String resolution, UUID actor) {
        WarrantyClaim c = claims.findById(claimId).orElseThrow(() -> DomainException.notFound("Warranty claim"));
        Warranty w = visibleWarranty(c.warrantyId, actor);
        if (!c.status.equals("OPEN"))
            throw DomainException.conflict("Claim is already closed");
        if (resolution == null || resolution.trim().length() < 5)
            throw DomainException.bad("Resolution must contain at least 5 characters");
        String oldStatus = c.status;
        c.resolution = resolution;
        c.status = "RESOLVED";
        c.resolvedAt = LocalDateTime.now();
        long days = Math.max(0, Duration.between(c.receivedAt, c.resolvedAt).toDays());
        c.pausedDays = (int) Math.min(days, Integer.MAX_VALUE);
        w.endDate = w.endDate.plusDays(c.pausedDays);
        warranties.save(w);
        WarrantyClaim saved = claims.save(c);
        audit.record(actor, "WARRANTY_CLAIM_RESOLVED", "WARRANTY_CLAIM", saved.id, oldStatus, saved.status, null);
        return saved;
    }

    public List<WarrantyClaim> claims(UUID id, UUID actor) {
        visibleWarranty(id, actor);
        return claims.findByWarrantyIdOrderByReceivedAtDesc(id);
    }

    private Warranty visibleWarranty(UUID id, UUID actor) {
        Warranty warranty = warranties.findById(id).orElseThrow(() -> DomainException.notFound("Warranty"));
        tickets.getVisible(warranty.ticketId, actor);
        return warranty;
    }
}
