package com.repairhub.backend.service;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.*;
import com.repairhub.backend.repository.*;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.*;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class PortalService {
    private final RepairTicketRepository tickets;
    private final CustomerRepository customers;
    private final DeviceRepository devices;
    private final TicketStatusHistoryRepository histories;
    private final TicketEvidenceRepository evidence;
    private final QuotationRepository quotes;
    private final ReviewRepository reviews;
    private final WarrantyRepository warranties;
    private final RedisTemplate<String, String> redis;
    private final TicketService ticketService;
    private final EvidenceStorageService storage;
    private final ConcurrentHashMap<String, Long> fallback = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, AtomicInteger> fallbackCounts = new ConcurrentHashMap<>();

    public PortalService(RepairTicketRepository t, CustomerRepository c, DeviceRepository d,
            TicketStatusHistoryRepository h, TicketEvidenceRepository e, QuotationRepository q, ReviewRepository r,
            WarrantyRepository w, RedisTemplate<String, String> redis, TicketService ts,
            EvidenceStorageService storage) {
        tickets = t;
        customers = c;
        devices = d;
        histories = h;
        evidence = e;
        quotes = q;
        reviews = r;
        warranties = w;
        this.redis = redis;
        ticketService = ts;
        this.storage = storage;
    }

    public PortalTicketView lookup(Requests.PortalLookup request, String ip) {
        rateLimit(ip);
        RepairTicket t = tickets.findByTicketCode(request.ticketCode())
                .orElseThrow(() -> DomainException.notFound("No matching ticket"));
        Customer c = customers.findById(t.customerId).orElseThrow(() -> DomainException.notFound("Customer"));
        if (!c.phone.endsWith(request.phoneLast4()))
            throw DomainException.notFound("No matching ticket");
        Device d = devices.findById(t.deviceId).orElseThrow(() -> DomainException.notFound("Device"));
        String id = d.imei != null ? d.imei : d.serialNumber;
        String masked = id == null ? "—"
                : id.length() <= 7 ? "••••" : id.substring(0, 3) + "••••" + id.substring(id.length() - 4);
        List<PortalTimelineItem> timeline = histories.findByTicketIdOrderByOccurredAtAsc(t.id).stream()
                .map(h -> new PortalTimelineItem(h.fromStatus, h.toStatus, h.occurredAt, h.note)).toList();
        List<PortalEvidenceItem> photos = evidence.findByTicketIdOrderByCapturedAtAsc(t.id).stream()
                .filter(e -> e.phase.equals("INTAKE") || e.phase.equals("HANDOVER"))
                .map(e -> new PortalEvidenceItem(e.phase, storage.createDownloadUrl(e.objectKey), e.capturedAt,
                        e.description))
                .toList();
        List<PortalQuoteItem> q = quotes.findByTicketIdOrderByVersionDesc(t.id).stream()
                .map(x -> new PortalQuoteItem(x.version, x.status, x.totalAmount, x.note)).toList();
        return new PortalTicketView(t.ticketCode, t.status.name(), t.priority.name(), d.brand, d.model, masked,
                t.receivedAt, t.expectedCompletionAt, timeline, photos, q);
    }

    @Transactional
    public Review submitReview(Requests.PortalLookup lookup, Requests.ReviewInput r, String ip) {
        PortalTicketView view = lookup(lookup, ip);
        RepairTicket t = tickets.findByTicketCode(view.ticketCode()).orElseThrow();
        if (t.status != TicketStatus.DELIVERED)
            throw DomainException.conflict("A review is available only after device delivery");
        Review review = reviews.findByTicketId(t.id).orElseGet(Review::new);
        if (review.id != null && review.submittedAt.isBefore(Instant.now().minus(Duration.ofHours(24))))
            throw DomainException.conflict("Review can only be updated within 24 hours");
        review.ticketId = t.id;
        review.score = r.score();
        review.comment = r.comment();
        review.feedbackTags = r.feedbackTags();
        review.submittedAt = Instant.now();
        return reviews.save(review);
    }

    @Transactional
    public QuotationDecision decideQuote(Requests.PortalLookup lookup, boolean approve, String reason, String ip) {
        PortalTicketView v = lookup(lookup, ip);
        RepairTicket t = tickets.findByTicketCode(v.ticketCode()).orElseThrow();
        Quotation q = ticketService.respondQuote(t.id, approve, reason, null);
        return new QuotationDecision(q.status, q.totalAmount);
    }

    public List<PortalWarrantyView> checkWarranty(String identifier) {
        String key = identifier == null ? "" : identifier.trim();
        Device d = devices.findByImei(key).or(() -> devices.findBySerialNumber(key))
                .orElseThrow(() -> DomainException.notFound("No warranty record found"));
        return warranties.findByDeviceIdOrderByEndDateDesc(d.id).stream().map(w -> {
            if (w.endDate.isBefore(LocalDate.now()) && w.status.equals("ACTIVE"))
                w.status = "EXPIRED";
            return PortalWarrantyView.from(w);
        }).toList();
    }

    private void rateLimit(String ip) {
        String k = "portal:rate:" + (ip == null ? "unknown" : ip);
        try {
            Long count = redis.opsForValue().increment(k);
            if (count != null && count == 1)
                redis.expire(k, Duration.ofMinutes(1));
            if (count != null && count > 15)
                throw new DomainException(429, "Too many tracking requests; retry in one minute");
        } catch (DomainException e) {
            throw e;
        } catch (Exception e) {
            long now = System.currentTimeMillis();
            Long started = fallback.get(k);
            if (started == null || now - started > 60000) {
                fallback.put(k, now);
                fallbackCounts.put(k, new AtomicInteger(0));
            }
            if (fallbackCounts.computeIfAbsent(k, x -> new AtomicInteger()).incrementAndGet() > 15)
                throw new DomainException(429, "Too many tracking requests; retry in one minute");
        }
    }

    public record QuotationDecision(String status, java.math.BigDecimal totalAmount) {
    }
}
