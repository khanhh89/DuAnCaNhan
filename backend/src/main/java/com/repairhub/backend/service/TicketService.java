package com.repairhub.backend.service;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.*;
import com.repairhub.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class TicketService {
    private static final Map<TicketStatus, Set<TicketStatus>> TRANSITIONS = Map.of(
            TicketStatus.RECEIVED, Set.of(TicketStatus.INSPECTING, TicketStatus.CANCELLED),
            TicketStatus.INSPECTING, Set.of(TicketStatus.QUOTED, TicketStatus.REPAIRING, TicketStatus.COMPLETED),
            TicketStatus.QUOTED, Set.of(TicketStatus.WAITING_CONFIRMATION),
            TicketStatus.WAITING_CONFIRMATION, Set.of(TicketStatus.REPAIRING, TicketStatus.QUOTED, TicketStatus.CANCELLED),
            TicketStatus.REPAIRING, Set.of(TicketStatus.QA_CHECKING, TicketStatus.ON_HOLD, TicketStatus.QUOTED),
            TicketStatus.ON_HOLD, Set.of(TicketStatus.REPAIRING, TicketStatus.CANCELLED),
            TicketStatus.QA_CHECKING, Set.of(TicketStatus.REPAIRING, TicketStatus.COMPLETED),
            TicketStatus.COMPLETED, Set.of(TicketStatus.DELIVERED));
    private final RepairTicketRepository tickets;
    private final CustomerRepository customers;
    private final DeviceRepository devices;
    private final UserRepository users;
    private final BranchRepository branches;
    private final SlaPolicyRepository policies;
    private final TicketStatusHistoryRepository histories;
    private final TicketEvidenceRepository evidences;
    private final QuotationRepository quotations;
    private final QuotationItemRepository quoteItems;
    private final PartRepository parts;
    private final LockedPartRepository lockedParts;
    private final PartUsageRepository usages;
    private final WarrantyRepository warranties;
    private final ReworkRepository reworks;
    private final TicketNoteRepository notes;
    private final BacklogAlertRepository backlogAlerts;
    private final EvidenceStorageService storage;
    private final AuditService audit;
    private final NotificationService notifications;
    private final SecretEncryptionService encryption;

    public TicketService(RepairTicketRepository t, CustomerRepository c, DeviceRepository d, UserRepository u,
            BranchRepository b, SlaPolicyRepository s, TicketStatusHistoryRepository h, TicketEvidenceRepository e,
            QuotationRepository q, QuotationItemRepository qi, PartRepository p, LockedPartRepository lp,
            PartUsageRepository pu, WarrantyRepository w, ReworkRepository rw, TicketNoteRepository tn,
            BacklogAlertRepository ba, EvidenceStorageService st, AuditService a, NotificationService n,
            SecretEncryptionService encryption) {
        tickets = t;
        customers = c;
        devices = d;
        users = u;
        branches = b;
        policies = s;
        histories = h;
        evidences = e;
        quotations = q;
        quoteItems = qi;
        parts = p;
        lockedParts = lp;
        usages = pu;
        warranties = w;
        reworks = rw;
        notes = tn;
        backlogAlerts = ba;
        storage = st;
        audit = a;
        notifications = n;
        this.encryption = encryption;
    }

    @Transactional
    public RepairTicket create(Requests.TicketInput r, UUID actor) {
        Customer c = customers.findById(r.customerId()).orElseThrow(() -> DomainException.notFound("Customer"));
        Device d = devices.findById(r.deviceId()).orElseThrow(() -> DomainException.notFound("Device"));
        if (!d.customerId.equals(c.id))
            throw DomainException.bad("Device does not belong to selected customer");
        if (tickets.findByDeviceIdAndActiveTrue(d.id).stream().anyMatch(x -> !terminal(x.status)))
            throw DomainException.conflict("Device already has an open repair ticket");
        if (r.evidences() == null || r.evidences().stream().noneMatch(x -> "INTAKE".equalsIgnoreCase(x.phase())))
            throw DomainException.bad("At least one intake evidence item is required");
        User creator = users.findById(actor).orElseThrow(() -> DomainException.notFound("User"));
        UUID branchId = creator.branchId;
        if (branchId == null)
            branchId = branches.findByActiveTrueOrderByNameAsc().stream().findFirst()
                    .orElseThrow(() -> DomainException.bad("Create an active branch before receiving devices")).id;
        TicketPriority priority = r.priority() == null ? TicketPriority.NORMAL : r.priority();
        RepairTicket t = new RepairTicket();
        t.ticketCode = "SRV-" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyMMdd")) + "-"
                + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT);
        t.publicTrackingToken = UUID.randomUUID().toString();
        t.branchId = branchId;
        t.customerId = c.id;
        t.deviceId = d.id;
        t.createdBy = actor;
        t.issueDescription = r.issueDescription().trim();
        t.initialCondition = r.initialCondition();
        t.accessories = r.accessories();
        t.devicePassword = encryption.encrypt(r.devicePassword());
        t.priority = priority;
        t.expectedCompletionAt = r.expectedCompletionAt();
        t.slaDueAt = Instant.now().plus(Duration.ofMinutes(slaMinutes(branchId, priority)));
        tickets.save(t);
        history(t, null, t.status, actor, "Ticket received");
        for (Requests.EvidenceInput x : r.evidences())
            saveEvidence(t, x, actor);
        audit.record(actor, "CREATE", "TICKET", t.id, null, t, null);
        return t;
    }

    @Transactional
    public RepairTicket transition(UUID id, Requests.Transition r, UUID actor) {
        RepairTicket t = getVisible(id, actor);
        TicketStatus target = r.status();
        if (!TRANSITIONS.getOrDefault(t.status, Set.of()).contains(target))
            throw DomainException.bad("Invalid state transition: " + t.status + " -> " + target);
        User actingUser = users.findById(actor).orElseThrow(() -> DomainException.notFound("User"));
        if (!canTransition(t.status, target, actingUser.role))
            throw DomainException.forbidden("Your role cannot perform this ticket transition");
        if ((target == TicketStatus.ON_HOLD || target == TicketStatus.CANCELLED)
                && (r.note() == null || r.note().trim().length() < 10))
            throw DomainException.bad("A reason of at least 10 characters is required");
        if (t.status == TicketStatus.QA_CHECKING && target == TicketStatus.REPAIRING
                && (r.note() == null || r.note().trim().length() < 5))
            throw DomainException.bad("A note of at least 5 characters is required when returning from QA to repair");
        if (target == TicketStatus.REPAIRING && !hasApprovedQuote(t.id) && !t.warrantyRepair)
            throw DomainException.conflict("An approved quotation is required before repair");
        if (target == TicketStatus.DELIVERED) {
            if (evidences.findByTicketIdOrderByCapturedAtAsc(id).stream().noneMatch(e -> e.phase.equals("HANDOVER")))
                throw DomainException.conflict("Handover evidence is required before delivery");
            if (evidences.findByTicketIdOrderByCapturedAtAsc(id).stream().noneMatch(e -> e.phase.equals("INTAKE")))
                throw DomainException.conflict("Intake evidence is required for before/after comparison");
            if (Boolean.TRUE.equals(r.beforeAfterVerified()))
                t.beforeAfterVerified = true;
        }
        Instant now = Instant.now();
        TicketStatus old = t.status;
        if ((old == TicketStatus.WAITING_CONFIRMATION || old == TicketStatus.ON_HOLD)
                && target != TicketStatus.WAITING_CONFIRMATION && target != TicketStatus.ON_HOLD
                && t.slaPausedAt != null) {
            if (t.slaDueAt != null) {
                t.slaDueAt = t.slaDueAt.plus(Duration.between(t.slaPausedAt, now));
            }
            t.slaPausedAt = null;
        }
        if ((target == TicketStatus.WAITING_CONFIRMATION || target == TicketStatus.ON_HOLD)
                && t.slaPausedAt == null) {
            t.slaPausedAt = now;
        }
        t.status = target;
        if (target == TicketStatus.COMPLETED) {
            t.slaMet = t.slaDueAt == null || !now.isAfter(t.slaDueAt);
        }
        if (target == TicketStatus.DELIVERED) {
            t.deliveredAt = now;
            t.closedAt = now;
            if (t.slaMet == null)
                t.slaMet = t.slaDueAt == null || !now.isAfter(t.slaDueAt);
            createWarranty(t);
        }
        if (target == TicketStatus.CANCELLED) {
            t.closedAt = now;
            t.active = false;
            usages.findAll().stream()
                    .filter(u -> u.ticketId.equals(t.id) && u.returnedAt == null)
                    .forEach(u -> returnPart(u.id, actor));
        }
        touchActivity(t, now);
        tickets.save(t);
        history(t, old, target, actor, r.note());
        audit.record(actor, "STATUS_CHANGE", "TICKET", t.id, old, target, null);
        notifyTicket(t, "TICKET_STATUS", "Ticket status updated", old + " → " + target);
        return t;
    }

    @Transactional
    public RepairTicket assign(UUID id, Requests.Assign r, UUID actor) {
        RepairTicket t = getVisible(id, actor);
        if (terminal(t.status))
            throw DomainException.conflict("Cannot assign a closed ticket");
        User technician = users.findById(r.technicianId()).orElseThrow(() -> DomainException.notFound("Technician"));
        if (technician.role != UserRole.TECHNICIAN || technician.status != AccountStatus.ACTIVE)
            throw DomainException.bad("Selected user is not an active technician");
        User assigningUser = users.findById(actor).orElseThrow(() -> DomainException.notFound("User"));
        if (assigningUser.role != UserRole.ADMIN && !Objects.equals(technician.branchId, t.branchId))
            throw DomainException.bad("Technician must belong to the ticket branch");
        UUID previous = t.technicianId;
        t.technicianId = technician.id;
        touchActivity(t, Instant.now());
        tickets.save(t);
        if (t.status == TicketStatus.RECEIVED) {
            TicketStatus old = t.status;
            t.status = TicketStatus.INSPECTING;
            tickets.save(t);
            history(t, old, t.status, actor, "Assigned to technician");
        } else if (previous != null && !previous.equals(technician.id)) {
            history(t, t.status, t.status, actor, "Reassigned technician: " + r.reason());
            notifications.create(previous, "TICKET_REASSIGNED", "Ticket reassigned",
                    t.ticketCode + " has been reassigned", id);
        }
        audit.record(actor, "ASSIGN_TECHNICIAN", "TICKET", id, previous, technician.id, null);
        notifications.create(technician.id, "TICKET_ASSIGNED", "New repair assigned",
                t.ticketCode + " has been assigned to you", id);
        return t;
    }

    @Transactional
    public TicketEvidence addEvidence(UUID id, Requests.EvidenceInput r, UUID actor) {
        RepairTicket t = getVisible(id, actor);
        return saveEvidence(t, r, actor);
    }

    @Transactional
    public Quotation createQuote(UUID id, Requests.QuoteInput r, UUID actor) {
        RepairTicket t = getVisible(id, actor);
        if (terminal(t.status))
            throw DomainException.conflict("Ticket is closed");
        if (r.laborAmount() == null || r.laborAmount().signum() < 0)
            throw DomainException.bad("Labor amount must be zero or greater");
        if (r.discountAmount() == null || r.discountAmount().signum() < 0)
            throw DomainException.bad("Discount amount must be zero or greater");
        List<Requests.QuoteLine> lines = r.items() == null ? List.of() : r.items();
        if (lines.isEmpty() && r.laborAmount().signum() == 0)
            throw DomainException.bad("Quotation must contain at least one charge item");
        if (lines.stream().anyMatch(line -> line.quantity() <= 0))
            throw DomainException.bad("Quotation line quantity must be greater than zero");
        List<Quotation> old = quotations.findByTicketIdOrderByVersionDesc(id);
        old.stream().filter(q -> Set.of("DRAFT", "SENT").contains(q.status)).forEach(q -> {
            q.status = "SUPERSEDED";
            quotations.save(q);
        });
        Quotation q = new Quotation();
        q.ticketId = id;
        q.version = old.stream().mapToInt(x -> x.version).max().orElse(0) + 1;
        q.status = "SENT";
        q.createdBy = actor;
        q.laborAmount = r.laborAmount();
        q.discountAmount = r.discountAmount();
        q.note = r.note();
        quotations.save(q);
        BigDecimal sum = q.laborAmount;
        for (Requests.QuoteLine line : lines) {
            BigDecimal price = line.unitPrice();
            if (line.partId() != null) {
                Part p = parts.findById(line.partId()).orElseThrow(() -> DomainException.notFound("Part"));
                price = p.unitPrice;
            }
            QuotationItem item = new QuotationItem();
            item.quotationId = q.id;
            item.partId = line.partId();
            item.description = line.description();
            item.quantity = line.quantity();
            item.unitPrice = price;
            item.lineTotal = price.multiply(BigDecimal.valueOf(line.quantity()));
            sum = sum.add(item.lineTotal);
            quoteItems.save(item);
        }
        q.totalAmount = sum.subtract(r.discountAmount()).max(BigDecimal.ZERO);
        quotations.save(q);
        TicketStatus oldStatus = t.status;
        if (oldStatus == TicketStatus.INSPECTING) {
            t.status = TicketStatus.QUOTED;
            tickets.save(t);
            history(t, oldStatus, t.status, actor, "Quotation v" + q.version + " sent");
            oldStatus = t.status;
        }
        t.status = TicketStatus.WAITING_CONFIRMATION;
        tickets.save(t);
        history(t, oldStatus, t.status, actor, "Awaiting customer confirmation");
        notifyTicket(t, "QUOTATION_SENT", "Quotation ready", "Please review quotation v" + q.version);
        return q;
    }

    @Transactional
    public Quotation respondQuote(UUID ticketId, boolean approved, String reason, UUID actor) {
        RepairTicket t = get(ticketId);
        if (t.status != TicketStatus.WAITING_CONFIRMATION)
            throw DomainException.conflict("Quotation response is only allowed while confirmation is pending");
        if (!approved && (reason == null || reason.trim().length() < 10))
            throw DomainException.bad("A rejection reason of at least 10 characters is required");
        Quotation q = quotations.findFirstByTicketIdAndStatusOrderByVersionDesc(ticketId, "SENT")
                .orElseThrow(() -> DomainException.notFound("Pending quotation"));
        q.status = approved ? "APPROVED" : "REJECTED";
        q.respondedAt = Instant.now();
        quotations.save(q);
        TicketStatus old = t.status;
        t.status = approved ? TicketStatus.REPAIRING : TicketStatus.CANCELLED;
        if (!approved) {
            t.closedAt = Instant.now();
            t.active = false;
        }
        tickets.save(t);
        history(t, old, t.status, actor, reason);
        audit.record(actor, approved ? "QUOTE_APPROVE" : "QUOTE_REJECT", "QUOTATION", q.id, null, q.status, null);
        notifyTicket(t, "QUOTATION_RESPONSE", "Quotation response", q.status);
        return q;
    }

    @Transactional
    public Part createPart(Requests.CreatePart r, UUID actor) {
        if (r.stockQuantity() < 0)
            throw DomainException.bad("Initial stock quantity must be zero or greater");
        if (r.unitPrice() == null || r.unitPrice().signum() < 0)
            throw DomainException.bad("Unit price must be zero or greater");
        Part p = new Part();
        p.sku = r.sku();
        p.name = r.name();
        p.compatibleModel = r.compatibleModel();
        p.unit = r.unit() == null ? "unit" : r.unit();
        p.unitPrice = r.unitPrice();
        p.stockQuantity = r.stockQuantity();
        p.warrantyMonths = r.warrantyMonths();
        parts.save(p);
        audit.record(actor, "CREATE", "PART", p.id, null, p, null);
        return p;
    }

    @Transactional
    public Part receiveStock(UUID partId, Requests.StockAdjustment r, UUID actor) {
        Part p = lockedParts.findLocked(partId).orElseThrow(() -> DomainException.notFound("Part"));
        if (r.quantity() <= 0)
            throw DomainException.bad("Stock quantity must be greater than zero");
        p.stockQuantity = Math.addExact(p.stockQuantity, r.quantity());
        parts.save(p);
        audit.record(actor, "STOCK_IN", "PART", p.id, null, p.stockQuantity, null);
        return p;
    }

    @Transactional
    public PartUsage usePart(UUID ticketId, Requests.UsePart r, UUID actor) {
        RepairTicket t = getVisible(ticketId, actor);
        if (t.status != TicketStatus.REPAIRING)
            throw DomainException.conflict("Parts can only be issued while a ticket is being repaired");
        if (r.quantity() <= 0)
            throw DomainException.bad("Part quantity must be greater than zero");
        if (!hasApprovedQuote(ticketId))
            throw DomainException.conflict("Approved quotation required before issuing chargeable parts");
        Part p = lockedParts.findLocked(r.partId()).orElseThrow(() -> DomainException.notFound("Part"));
        if (p.stockQuantity < r.quantity())
            throw DomainException.conflict("Insufficient stock; available quantity is " + p.stockQuantity);
        p.stockQuantity -= r.quantity();
        parts.save(p);
        PartUsage usage = new PartUsage();
        usage.ticketId = ticketId;
        usage.partId = p.id;
        usage.quantity = r.quantity();
        usage.unitPrice = p.unitPrice;
        usages.save(usage);
        audit.record(actor, "PART_ISSUED", "TICKET", ticketId, null, usage, null);
        return usage;
    }

    @Transactional
    public void returnPart(UUID usageId, UUID actor) {
        PartUsage u = usages.findById(usageId).orElseThrow(() -> DomainException.notFound("Part usage"));
        getVisible(u.ticketId, actor);
        if (u.returnedAt != null)
            throw DomainException.conflict("Part usage already returned");
        Part p = lockedParts.findLocked(u.partId).orElseThrow(() -> DomainException.notFound("Part"));
        p.stockQuantity = Math.addExact(p.stockQuantity, u.quantity);
        u.returnedAt = Instant.now();
        parts.save(p);
        usages.save(u);
        audit.record(actor, "PART_RETURNED", "TICKET", u.ticketId, null, u, null);
    }

    @Transactional
    public Rework createRework(UUID ticketId, String reason, UUID actor) {
        RepairTicket t = getVisible(ticketId, actor);
        if (reason == null || reason.trim().length() < 5)
            throw DomainException.bad("Rework reason must be at least 5 characters");
        Rework r = new Rework();
        r.ticketId = t.id;
        r.reason = reason;
        reworks.save(r);
        audit.record(actor, "REWORK_OPENED", "REWORK", r.id, null, r, null);
        notifyTicket(t, "REWORK_OPENED", "Rework reported", reason);
        return r;
    }

    public RepairTicket get(UUID id) {
        return tickets.findById(id).orElseThrow(() -> DomainException.notFound("Ticket"));
    }

    public List<RepairTicket> list() {
        return tickets.findAll();
    }

    public List<RepairTicket> listVisible(UUID actorId) {
        User actor = users.findById(actorId).orElseThrow(() -> DomainException.notFound("User"));
        return tickets.findAll().stream().filter(ticket -> canAccess(ticket, actor)).toList();
    }

    public RepairTicket getVisible(UUID id, UUID actorId) {
        User actor = users.findById(actorId).orElseThrow(() -> DomainException.notFound("User"));
        RepairTicket ticket = get(id);
        if (!canAccess(ticket, actor))
            throw DomainException.notFound("Ticket");
        return ticket;
    }

    public List<PartUsage> activePartUsages(UUID ticketId, UUID actorId) {
        getVisible(ticketId, actorId);
        return usages.findByTicketIdAndReturnedAtIsNull(ticketId);
    }

    public List<TicketStatusHistory> timeline(UUID id) {
        get(id);
        return histories.findByTicketIdOrderByOccurredAtAsc(id);
    }

    public List<TicketEvidence> evidence(UUID id) {
        get(id);
        return evidences.findByTicketIdOrderByCapturedAtAsc(id);
    }

    public List<Quotation> quotes(UUID id) {
        get(id);
        return quotations.findByTicketIdOrderByVersionDesc(id);
    }

    public List<Part> parts() {
        return parts.findByActiveTrueOrderByNameAsc();
    }

    private TicketEvidence saveEvidence(RepairTicket t, Requests.EvidenceInput r, UUID actor) {
        String phase = r.phase().toUpperCase(Locale.ROOT);
        if (!Set.of("INTAKE", "HANDOVER", "REPAIR").contains(phase))
            throw DomainException.bad("Evidence phase must be INTAKE, REPAIR, or HANDOVER");
        TicketEvidence e = new TicketEvidence();
        e.ticketId = t.id;
        e.phase = phase;
        e.objectKey = r.objectKey();
        e.contentType = r.contentType();
        e.sha256 = r.sha256();
        e.description = r.description();
        e.uploadedBy = actor;
        evidences.save(e);
        audit.record(actor, "EVIDENCE_ADDED", "EVIDENCE", e.id, null, e, null);
        return e;
    }

    private int slaMinutes(UUID branch, TicketPriority priority) {
        return policies.findFirstByBranchIdAndPriorityAndActiveTrue(branch, priority)
                .or(() -> policies.findFirstByBranchIdIsNullAndPriorityAndActiveTrue(priority))
                .map(x -> x.targetMinutes).orElse(switch (priority) {
                    case LOW -> 4320;
                    case NORMAL -> 2880;
                    case HIGH -> 1440;
                    case URGENT -> 480;
                });
    }

    private void history(RepairTicket t, TicketStatus from, TicketStatus to, UUID actor, String note) {
        TicketStatusHistory h = new TicketStatusHistory();
        h.ticketId = t.id;
        h.fromStatus = from == null ? null : from.name();
        h.toStatus = to.name();
        h.actorId = actor;
        h.note = note;
        h.occurredAt = Instant.now();
        histories.save(h);
    }

    private boolean hasApprovedQuote(UUID ticket) {
        return quotations.findByTicketIdOrderByVersionDesc(ticket).stream().findFirst()
                .map(q -> q.status.equals("APPROVED")).orElse(false);
    }

    private boolean terminal(TicketStatus s) {
        return s == TicketStatus.DELIVERED || s == TicketStatus.CANCELLED;
    }

    private boolean canAccess(RepairTicket ticket, User actor) {
        return switch (actor.role) {
            case ADMIN -> true;
            case MANAGER, RECEPTIONIST -> Objects.equals(ticket.branchId, actor.branchId);
            case TECHNICIAN -> Objects.equals(ticket.technicianId, actor.id);
        };
    }

    private boolean canTransition(TicketStatus from, TicketStatus to, UserRole role) {
        if (role == UserRole.ADMIN || role == UserRole.MANAGER)
            return true;
        if (role == UserRole.RECEPTIONIST)
            return (from == TicketStatus.RECEIVED && Set.of(TicketStatus.INSPECTING, TicketStatus.CANCELLED).contains(to))
                    || (from == TicketStatus.COMPLETED && to == TicketStatus.DELIVERED);
        return switch (from) {
            case INSPECTING -> Set.of(TicketStatus.REPAIRING, TicketStatus.COMPLETED).contains(to);
            case REPAIRING -> Set.of(TicketStatus.QA_CHECKING, TicketStatus.ON_HOLD).contains(to);
            case QA_CHECKING -> Set.of(TicketStatus.REPAIRING, TicketStatus.COMPLETED).contains(to);
            case ON_HOLD -> to == TicketStatus.REPAIRING;
            default -> false;
        };
    }

    private void createWarranty(RepairTicket t) {
        if (warranties.findByDeviceIdOrderByEndDateDesc(t.deviceId).stream().anyMatch(w -> w.ticketId.equals(t.id)))
            return;
        Warranty w = new Warranty();
        w.warrantyCode = "WAR-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT);
        w.ticketId = t.id;
        w.deviceId = t.deviceId;
        w.customerId = t.customerId;
        int months = usages.findAll().stream()
                .filter(u -> u.ticketId.equals(t.id) && u.returnedAt == null)
                .map(u -> parts.findById(u.partId).map(p -> p.warrantyMonths).orElse(0))
                .max(Integer::compareTo)
                .orElse(0);
        w.startDate = LocalDate.now();
        w.endDate = w.startDate.plusMonths(months > 0 ? months : 3);
        warranties.save(w);
    }

    public List<Map<String, Object>> techniciansWorkload() {
        Instant now = Instant.now();
        List<RepairTicket> all = tickets.findAll();
        return users.findByDeletedAtIsNullOrderByFullNameAsc().stream()
                .filter(u -> u.role == UserRole.TECHNICIAN && u.status == AccountStatus.ACTIVE)
                .map(u -> {
                    List<RepairTicket> mine = all.stream().filter(t -> u.id.equals(t.technicianId)).toList();
                    long activeCount = mine.stream().filter(t -> !terminal(t.status)).count();
                    long overdueCount = mine.stream().filter(t -> !terminal(t.status) && t.slaDueAt != null && t.slaDueAt.isBefore(now)).count();
                    long nearSlaCount = mine.stream().filter(t -> !terminal(t.status) && t.slaDueAt != null && !t.slaDueAt.isBefore(now) && Duration.between(now, t.slaDueAt).toHours() <= 4).count();
                    long deliveredCount = mine.stream().filter(t -> t.status == TicketStatus.DELIVERED).count();
                    long slaMetCount = mine.stream().filter(t -> t.status == TicketStatus.DELIVERED && Boolean.TRUE.equals(t.slaMet)).count();
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("technicianId", u.id);
                    m.put("fullName", u.fullName);
                    m.put("branchId", u.branchId);
                    m.put("activeTickets", activeCount);
                    m.put("nearSlaTickets", nearSlaCount);
                    m.put("overdueTickets", overdueCount);
                    m.put("deliveredTickets", deliveredCount);
                    m.put("slaRate", deliveredCount == 0 ? 100.0 : 100.0 * slaMetCount / deliveredCount);
                    return m;
                }).toList();
    }

    @Transactional
    public TicketNote addNote(UUID ticketId, Requests.NoteInput r, UUID actor) {
        RepairTicket t = get(ticketId);
        String type = r.noteType().trim().toUpperCase(Locale.ROOT);
        if (!Set.of("DIAGNOSIS", "PROGRESS", "INTERNAL").contains(type))
            throw DomainException.bad("Note type must be DIAGNOSIS, PROGRESS, or INTERNAL");
        TicketNote n = new TicketNote();
        n.ticketId = ticketId;
        n.authorId = actor;
        n.noteType = type;
        n.content = r.content().trim();
        notes.save(n);
        touchActivity(t, Instant.now());
        tickets.save(t);
        audit.record(actor, "NOTE_ADDED", "TICKET", ticketId, null, Map.of("type", type), null);
        return n;
    }

    public List<TicketNote> notes(UUID ticketId) {
        get(ticketId);
        return notes.findByTicketIdOrderByCreatedAtAsc(ticketId);
    }

    public Map<String, Object> costSummary(UUID ticketId) {
        RepairTicket t = get(ticketId);
        BigDecimal partsCost = usages.findAll().stream()
                .filter(u -> u.ticketId.equals(ticketId) && u.returnedAt == null)
                .map(u -> u.unitPrice.multiply(BigDecimal.valueOf(u.quantity)))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        Quotation latest = quotations.findByTicketIdOrderByVersionDesc(ticketId).stream().findFirst().orElse(null);
        BigDecimal labor = latest != null ? latest.laborAmount : BigDecimal.ZERO;
        BigDecimal discount = latest != null ? latest.discountAmount : BigDecimal.ZERO;
        BigDecimal total = partsCost.add(labor).subtract(discount).max(BigDecimal.ZERO);
        return Map.of("partsCost", partsCost, "laborCost", labor, "discountAmount", discount,
                "totalCost", total, "estimatedCost", t.estimatedCost, "finalCost", t.finalCost);
    }

    @Transactional
    public void deleteEvidence(UUID ticketId, UUID evidenceId, UUID actor) {
        RepairTicket t = get(ticketId);
        TicketEvidence e = evidences.findById(evidenceId).orElseThrow(() -> DomainException.notFound("Evidence"));
        if (!e.ticketId.equals(ticketId))
            throw DomainException.bad("Evidence does not belong to this ticket");
        if ("INTAKE".equals(e.phase) && t.status != TicketStatus.RECEIVED)
            throw DomainException.conflict("Cannot delete INTAKE evidence after ticket leaves RECEIVED status");
        evidences.delete(e);
        audit.record(actor, "EVIDENCE_DELETED", "EVIDENCE", evidenceId, e.objectKey, null, null);
    }

    public Map<String, Object> evidenceComparison(UUID ticketId) {
        List<TicketEvidence> all = evidence(ticketId);
        List<Map<String, Object>> intake = all.stream().filter(e -> "INTAKE".equals(e.phase)).map(this::evidenceView).toList();
        List<Map<String, Object>> repair = all.stream().filter(e -> "REPAIR".equals(e.phase)).map(this::evidenceView).toList();
        List<Map<String, Object>> handover = all.stream().filter(e -> "HANDOVER".equals(e.phase)).map(this::evidenceView).toList();
        return Map.of("intake", intake, "repair", repair, "handover", handover);
    }

    private Map<String, Object> evidenceView(TicketEvidence e) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", e.id);
        m.put("phase", e.phase);
        m.put("objectKey", e.objectKey);
        m.put("downloadUrl", e.objectKey != null && e.objectKey.startsWith("http") ? e.objectKey : storage.createDownloadUrl(e.objectKey));
        m.put("capturedAt", e.capturedAt);
        m.put("description", e.description);
        return m;
    }

    @Transactional
    public Part updatePart(UUID id, Requests.UpdatePart r, UUID actor) {
        Part p = parts.findById(id).orElseThrow(() -> DomainException.notFound("Part"));
        if (r.name() != null && !r.name().isBlank()) p.name = r.name().trim();
        if (r.compatibleModel() != null) p.compatibleModel = r.compatibleModel();
        if (r.unit() != null && !r.unit().isBlank()) p.unit = r.unit().trim();
        if (r.unitPrice() != null) p.unitPrice = r.unitPrice();
        if (r.minStockQuantity() != null) p.minStockQuantity = r.minStockQuantity();
        if (r.warrantyMonths() != null) p.warrantyMonths = r.warrantyMonths();
        parts.save(p);
        audit.record(actor, "UPDATE", "PART", id, null, p, null);
        return p;
    }

    @Transactional
    public void deletePart(UUID id, UUID actor) {
        Part p = parts.findById(id).orElseThrow(() -> DomainException.notFound("Part"));
        p.active = false;
        parts.save(p);
        audit.record(actor, "SOFT_DELETE", "PART", id, null, "inactive", null);
    }

    public List<PartUsage> ticketParts(UUID ticketId) {
        get(ticketId);
        return usages.findAll().stream().filter(u -> u.ticketId.equals(ticketId)).toList();
    }

    private void touchActivity(RepairTicket t, Instant now) {
        t.lastActivityAt = now;
        backlogAlerts.findByTicketIdAndStatus(t.id, "OPEN").forEach(a -> {
            a.status = "RESOLVED";
            a.resolvedAt = now;
            backlogAlerts.save(a);
        });
    }

    private void notifyTicket(RepairTicket t, String type, String title, String body) {
        if (t.technicianId != null)
            notifications.create(t.technicianId, type, title, body, t.id);
        User creator = users.findById(t.createdBy).orElse(null);
        if (creator != null && !creator.id.equals(t.technicianId))
            notifications.create(creator.id, type, title, body, t.id);
    }
}
