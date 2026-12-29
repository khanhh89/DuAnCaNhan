package com.repairhub.backend;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.*;
import com.repairhub.backend.repository.*;
import com.repairhub.backend.security.JwtService;
import com.repairhub.backend.service.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.*;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SrsCoreTests {
    @Mock UserRepository users;
    @Mock RefreshTokenRepository refreshTokens;
    @Mock AuditLogRepository auditLogs;
    @Mock RepairTicketRepository tickets;
    @Mock CustomerRepository customers;
    @Mock DeviceRepository devices;
    @Mock BranchRepository branches;
    @Mock SlaPolicyRepository policies;
    @Mock TicketStatusHistoryRepository histories;
    @Mock TicketEvidenceRepository evidences;
    @Mock QuotationRepository quotations;
    @Mock QuotationItemRepository quoteItems;
    @Mock PartRepository parts;
    @Mock LockedPartRepository lockedParts;
    @Mock PartUsageRepository usages;
    @Mock WarrantyRepository warranties;
    @Mock WarrantyClaimRepository warrantyClaims;
    @Mock ReworkRepository reworks;
    @Mock TicketNoteRepository notes;
    @Mock BacklogAlertRepository backlogAlerts;
    @Mock NotificationRepository notificationRepo;

    private AuditService realAudit() {
        return new AuditService(auditLogs, users, new ObjectMapper());
    }

    @Test
    void f01_autoLocksAccountAfterFiveFailedAttempts() {
        PasswordEncoder encoder = new BCryptPasswordEncoder();
        JwtService jwt = new JwtService("test-secret-key-at-least-32-characters-long-123456", Duration.ofMinutes(30));
        AuthService auth = new AuthService(users, refreshTokens, encoder, jwt, realAudit());

        User u = new User();
        u.id = UUID.randomUUID();
        u.email = "tech@repairhub.vn";
        u.passwordHash = encoder.encode("CorrectPass1!");
        u.role = UserRole.TECHNICIAN;
        u.status = AccountStatus.ACTIVE;
        u.failedLoginCount = 4;
        u.loginFailureWindowStart = Instant.now();

        when(users.findByEmailIgnoreCaseAndDeletedAtIsNull("tech@repairhub.vn")).thenReturn(Optional.of(u));

        assertThrows(DomainException.class, () -> auth.login(new Requests.Login("tech@repairhub.vn", "WrongPass")));
        assertEquals(AccountStatus.LOCKED, u.status);
        assertNotNull(u.lockedUntil);
        verify(auditLogs, atLeastOnce()).save(any(AuditLog.class));
    }

    @Test
    void f08_f14_slaPausesOnWaitingConfirmationAndResumes() {
        NotificationService notifService = new NotificationService(notificationRepo, null);
        TicketService service = new TicketService(
                tickets, customers, devices, users, branches, policies, histories, evidences,
                quotations, quoteItems, parts, lockedParts, usages, warranties, reworks,
                notes, backlogAlerts, null, realAudit(), notifService, null);

        UUID ticketId = UUID.randomUUID();
        UUID actorId = UUID.randomUUID();
        RepairTicket t = new RepairTicket();
        t.id = ticketId;
        t.ticketCode = "SRV-261229-TEST01";
        t.status = TicketStatus.QUOTED;
        t.slaDueAt = Instant.now().plus(Duration.ofHours(10));
        t.createdBy = actorId;

        User actor = new User();
        actor.id = actorId;
        actor.role = UserRole.ADMIN;
        when(users.findById(actorId)).thenReturn(Optional.of(actor));
        when(tickets.findById(ticketId)).thenReturn(Optional.of(t));
        when(backlogAlerts.findByTicketIdAndStatus(ticketId, "OPEN")).thenReturn(List.of());

        service.transition(ticketId, new Requests.Transition(TicketStatus.WAITING_CONFIRMATION, "Sent quote"), actorId);
        assertNotNull(t.slaPausedAt);

        Instant pausedAt = Instant.now().minus(Duration.ofHours(2));
        t.slaPausedAt = pausedAt;
        Instant originalDue = t.slaDueAt;

        Quotation approved = new Quotation();
        approved.status = "APPROVED";
        when(quotations.findByTicketIdOrderByVersionDesc(ticketId)).thenReturn(List.of(approved));

        service.transition(ticketId, new Requests.Transition(TicketStatus.REPAIRING, "Customer approved"), actorId);
        assertNull(t.slaPausedAt);
        assertTrue(t.slaDueAt.isAfter(originalDue.plus(Duration.ofMinutes(110))));
    }

    @Test
    void f12_warrantyClaimResolveExtendsEndDateAndAudits() {
        NotificationService notifService = new NotificationService(notificationRepo, null);
        TicketService ts = new TicketService(
                tickets, customers, devices, users, branches, policies, histories, evidences,
                quotations, quoteItems, parts, lockedParts, usages, warranties, reworks,
                notes, backlogAlerts, null, realAudit(), notifService, null);
        WarrantyService ws = new WarrantyService(warranties, warrantyClaims, realAudit(), ts);
        UUID warrantyId = UUID.randomUUID();
        UUID claimId = UUID.randomUUID();
        UUID ticketId = UUID.randomUUID();
        UUID actorId = UUID.randomUUID();

        User actor = new User();
        actor.id = actorId;
        actor.role = UserRole.ADMIN;
        RepairTicket t = new RepairTicket();
        t.id = ticketId;
        t.createdBy = actorId;

        Warranty w = new Warranty();
        w.id = warrantyId;
        w.ticketId = ticketId;
        w.startDate = LocalDate.now().minusDays(10);
        w.endDate = LocalDate.now().plusDays(80);
        LocalDate before = w.endDate;

        WarrantyClaim claim = new WarrantyClaim();
        claim.id = claimId;
        claim.warrantyId = warrantyId;
        claim.status = "OPEN";
        claim.receivedAt = LocalDateTime.now().minusDays(3);

        when(users.findById(actorId)).thenReturn(Optional.of(actor));
        when(tickets.findById(ticketId)).thenReturn(Optional.of(t));
        when(warrantyClaims.findById(claimId)).thenReturn(Optional.of(claim));
        when(warranties.findById(warrantyId)).thenReturn(Optional.of(w));
        when(warrantyClaims.save(any())).thenAnswer(inv -> inv.getArgument(0));

        WarrantyClaim resolved = ws.resolveClaim(claimId, "Replaced screen", actorId);
        assertEquals("RESOLVED", resolved.status);
        assertEquals(3, resolved.pausedDays);
        assertEquals(before.plusDays(3), w.endDate);
        verify(auditLogs, atLeastOnce()).save(any(AuditLog.class));
    }
}
