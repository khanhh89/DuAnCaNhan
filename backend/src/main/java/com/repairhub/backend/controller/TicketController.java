package com.repairhub.backend.controller;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.*;
import com.repairhub.backend.repository.*;
import com.repairhub.backend.security.CurrentUser;
import com.repairhub.backend.service.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.*;

@RestController
@RequestMapping("/api/v1")
public class TicketController {
    private final TicketService tickets;
    private final CurrentUser current;
    private final EvidenceStorageService storage;
    private final WarrantyRepository warranties;
    private final DashboardService dashboard;
    private final PaymentRepository payments;
    private final CommissionRepository commissions;

    public TicketController(TicketService t, CurrentUser c, EvidenceStorageService s, WarrantyRepository w,
            DashboardService d, PaymentRepository p, CommissionRepository cr) {
        tickets = t;
        current = c;
        storage = s;
        warranties = w;
        dashboard = d;
        payments = p;
        commissions = cr;
    }

    @PostMapping("/tickets")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST')")
    public ApiResponse<TicketView> create(@Valid @RequestBody Requests.TicketInput r) {
        return ApiResponse.ok(TicketView.from(tickets.create(r, current.get().id)));
    }

    @GetMapping("/tickets")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST','TECHNICIAN')")
    public ApiResponse<List<TicketView>> list(@RequestParam(required = false) TicketStatus status,
            @RequestParam(required = false) String q) {
        return ApiResponse.ok(tickets.listVisible(current.get().id).stream()
                .filter(t -> status == null || t.status == status)
                .filter(t -> q == null || t.ticketCode.toLowerCase(Locale.ROOT).contains(q.toLowerCase(Locale.ROOT)))
                .map(TicketView::from).toList());
    }

    @GetMapping("/tickets/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST','TECHNICIAN')")
    public ApiResponse<TicketView> get(@PathVariable UUID id) {
        return ApiResponse.ok(TicketView.from(tickets.getVisible(id, current.get().id)));
    }

    @PostMapping("/tickets/{id}/transition")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST','TECHNICIAN')")
    public ApiResponse<TicketView> transition(@PathVariable UUID id, @Valid @RequestBody Requests.Transition r) {
        return ApiResponse.ok(TicketView.from(tickets.transition(id, r, current.get().id)));
    }

    @PostMapping("/tickets/{id}/assignment")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<TicketView> assign(@PathVariable UUID id, @Valid @RequestBody Requests.Assign r) {
        return ApiResponse.ok(TicketView.from(tickets.assign(id, r, current.get().id)));
    }

    @PostMapping("/evidence/intake-upload-url")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST')")
    public ApiResponse<EvidenceStorageService.UploadTarget> intakeUploadUrl(@RequestParam String filename,
            @RequestParam(required = false) String contentType) {
        return ApiResponse.ok(storage.createIntakeTarget(filename, contentType));
    }

    @PostMapping("/tickets/{id}/evidence/upload-url")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST','TECHNICIAN')")
    public ApiResponse<EvidenceStorageService.UploadTarget> uploadUrl(@PathVariable UUID id,
            @RequestParam String filename, @RequestParam(required = false) String contentType) {
        tickets.getVisible(id, current.get().id);
        return ApiResponse.ok(storage.createUploadTarget(id, filename, contentType));
    }

    @PostMapping("/tickets/{id}/evidence")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST','TECHNICIAN')")
    public ApiResponse<TicketEvidence> evidence(@PathVariable UUID id, @Valid @RequestBody Requests.EvidenceInput r) {
        return ApiResponse.ok(tickets.addEvidence(id, r, current.get().id));
    }

    @GetMapping("/technicians/workload")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST')")
    public ApiResponse<List<Map<String, Object>>> techniciansWorkload() {
        return ApiResponse.ok(tickets.techniciansWorkload());
    }

    @PostMapping("/tickets/{id}/notes")
    public ApiResponse<TicketNote> addNote(@PathVariable UUID id, @Valid @RequestBody Requests.NoteInput r) {
        return ApiResponse.ok(tickets.addNote(id, r, current.get().id));
    }

    @GetMapping("/tickets/{id}/notes")
    public ApiResponse<List<TicketNote>> notes(@PathVariable UUID id) {
        return ApiResponse.ok(tickets.notes(id));
    }

    @GetMapping("/tickets/{id}/cost-summary")
    public ApiResponse<Map<String, Object>> costSummary(@PathVariable UUID id) {
        return ApiResponse.ok(tickets.costSummary(id));
    }

    @DeleteMapping("/tickets/{id}/evidence/{evidenceId}")
    public ApiResponse<Void> deleteEvidence(@PathVariable UUID id, @PathVariable UUID evidenceId) {
        tickets.deleteEvidence(id, evidenceId, current.get().id);
        return ApiResponse.ok(null);
    }

    @GetMapping("/tickets/{id}/evidence/comparison")
    public ApiResponse<Map<String, Object>> evidenceComparison(@PathVariable UUID id) {
        return ApiResponse.ok(tickets.evidenceComparison(id));
    }

    @GetMapping("/tickets/{id}/evidence")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST','TECHNICIAN')")
    public ApiResponse<List<TicketEvidence>> evidence(@PathVariable UUID id) {
        tickets.getVisible(id, current.get().id);
        return ApiResponse.ok(tickets.evidence(id));
    }

    @PostMapping("/tickets/{id}/quotations")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST','TECHNICIAN')")
    public ApiResponse<Quotation> quote(@PathVariable UUID id, @Valid @RequestBody Requests.QuoteInput r) {
        return ApiResponse.ok(tickets.createQuote(id, r, current.get().id));
    }

    @GetMapping("/tickets/{id}/quotations")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST','TECHNICIAN')")
    public ApiResponse<List<Quotation>> quotes(@PathVariable UUID id) {
        tickets.getVisible(id, current.get().id);
        return ApiResponse.ok(tickets.quotes(id));
    }

    @PostMapping("/tickets/{id}/quotation-response")
    public ApiResponse<Quotation> quoteResponse(@PathVariable UUID id, @RequestParam boolean approved,
            @RequestParam(required = false) String reason) {
        tickets.getVisible(id, current.get().id);
        return ApiResponse.ok(tickets.respondQuote(id, approved, reason, current.get().id));
    }

    @GetMapping("/tickets/{id}/timeline")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST','TECHNICIAN')")
    public ApiResponse<List<TicketStatusHistory>> timeline(@PathVariable UUID id) {
        tickets.getVisible(id, current.get().id);
        return ApiResponse.ok(tickets.timeline(id));
    }

    @GetMapping("/devices/{id}/journey")
    public ApiResponse<Map<String, Object>> journey(@PathVariable UUID id) {
        List<RepairTicket> list = tickets.listVisible(current.get().id).stream().filter(t -> t.deviceId.equals(id))
                .sorted(Comparator.comparing(t -> t.receivedAt)).toList();
        if (list.isEmpty())
            throw DomainException.notFound("Device journey");
        List<Map<String, Object>> result = list.stream().map(t -> Map.<String, Object>of("ticket", TicketView.from(t),
                "timeline", tickets.timeline(t.id), "evidence", tickets.evidence(t.id))).toList();
        return ApiResponse.ok(Map.of("deviceId", id, "journey", result));
    }

    @PostMapping("/parts")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<Part> createPart(@Valid @RequestBody Requests.CreatePart r) {
        return ApiResponse.ok(tickets.createPart(r, current.get().id));
    }

    @GetMapping("/parts")
    public ApiResponse<List<Part>> parts() {
        return ApiResponse.ok(tickets.parts());
    }

    @PutMapping("/parts/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<Part> updatePart(@PathVariable UUID id, @Valid @RequestBody Requests.UpdatePart r) {
        return ApiResponse.ok(tickets.updatePart(id, r, current.get().id));
    }

    @DeleteMapping("/parts/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<Void> deletePart(@PathVariable UUID id) {
        tickets.deletePart(id, current.get().id);
        return ApiResponse.ok(null);
    }

    @PostMapping("/tickets/{id}/parts")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','TECHNICIAN')")
    public ApiResponse<PartUsage> usePart(@PathVariable UUID id, @Valid @RequestBody Requests.UsePart r) {
        return ApiResponse.ok(tickets.usePart(id, r, current.get().id));
    }

    @GetMapping("/tickets/{id}/parts")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST','TECHNICIAN')")
    public ApiResponse<List<PartUsage>> partUsages(@PathVariable UUID id) {
        return ApiResponse.ok(tickets.activePartUsages(id, current.get().id));
    }

    @PostMapping("/part-usages/{id}/return")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','TECHNICIAN')")
    public ApiResponse<Void> returnPart(@PathVariable UUID id) {
        tickets.returnPart(id, current.get().id);
        return ApiResponse.ok(null);
    }

    @PostMapping("/tickets/{id}/reworks")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST','TECHNICIAN')")
    public ApiResponse<Rework> rework(@PathVariable UUID id, @RequestParam String reason) {
        return ApiResponse.ok(tickets.createRework(id, reason, current.get().id));
    }

    @GetMapping("/tickets/{id}/payments")
    public ApiResponse<List<Payment>> payments(@PathVariable UUID id) {
        tickets.getVisible(id, current.get().id);
        return ApiResponse.ok(payments.findAll().stream().filter(p -> p.ticketId.equals(id)).toList());
    }

    @GetMapping("/tickets/{id}/commission")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<Commission> commission(@PathVariable UUID id) {
        tickets.getVisible(id, current.get().id);
        return ApiResponse.ok(commissions.findByTicketId(id).orElseThrow(() -> DomainException.notFound("Commission")));
    }

    @GetMapping("/dashboard")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST','TECHNICIAN')")
    public ApiResponse<DashboardMetrics> dashboard(@RequestParam(required = false) java.time.LocalDate from,
            @RequestParam(required = false) java.time.LocalDate to) {
        return ApiResponse.ok(dashboard.metrics(from, to, current.get().id));
    }

    @GetMapping("/warranties")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST','TECHNICIAN')")
    public ApiResponse<List<Warranty>> warranties(@RequestParam UUID deviceId) {
        if (tickets.listVisible(current.get().id).stream().noneMatch(ticket -> ticket.deviceId.equals(deviceId)))
            throw DomainException.notFound("Warranty");
        return ApiResponse.ok(warranties.findByDeviceIdOrderByEndDateDesc(deviceId));
    }
}
