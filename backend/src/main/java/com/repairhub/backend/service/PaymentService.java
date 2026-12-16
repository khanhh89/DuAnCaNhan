package com.repairhub.backend.service;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.*;
import com.repairhub.backend.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

@Service
public class PaymentService {
    private final WebhookEventRepository events;
    private final PaymentRepository payments;
    private final RepairTicketRepository tickets;
    private final QuotationRepository quotes;
    private final CommissionRepository commissions;
    private final AuditService audit;
    private final String secret;

    public PaymentService(WebhookEventRepository e, PaymentRepository p, RepairTicketRepository t,
            QuotationRepository q, CommissionRepository c, AuditService a,
            @Value("${app.payment.webhook-secret}") String secret) {
        events = e;
        payments = p;
        tickets = t;
        quotes = q;
        commissions = c;
        audit = a;
        this.secret = secret;
    }

    @Transactional
    public Map<String, Object> process(Requests.PaymentWebhook req, String signature) {
        if (!constantEquals(sign(req), signature == null ? "" : signature))
            throw DomainException.forbidden("Invalid payment webhook signature");
        if (events.existsByEventId(req.eventId()))
            return Map.of("accepted", true, "duplicate", true);
        WebhookEvent event = new WebhookEvent();
        event.eventId = req.eventId();
        event.provider = req.provider();
        event.status = "PROCESSING";
        events.saveAndFlush(event);
        RepairTicket ticket = tickets.findById(req.ticketId()).orElseThrow(() -> DomainException.notFound("Ticket"));
        Payment p = payments.findByProviderReference(req.providerReference()).orElseGet(Payment::new);
        if (p.id == null) {
            p.ticketId = ticket.id;
            p.provider = req.provider();
            p.providerReference = req.providerReference();
            p.amount = req.amount();
        } else if (!p.ticketId.equals(ticket.id) || p.amount.compareTo(req.amount()) != 0)
            throw DomainException.conflict("Payment reference does not match the ticket or amount");
        String status = req.status().toUpperCase(Locale.ROOT);
        p.status = status;
        if (Set.of("PAID", "SUCCESS", "SUCCEEDED", "COMPLETED").contains(status)) {
            p.status = "PAID";
            p.paidAt = Instant.now();
            quotes.findFirstByTicketIdAndStatusOrderByVersionDesc(ticket.id, "APPROVED").ifPresent(q -> {
                if (q.totalAmount.compareTo(p.amount) != 0)
                    throw DomainException.conflict("Payment amount does not match the approved quotation");
            });
        }
        payments.save(p);
        if (p.status.equals("PAID") && ticket.technicianId != null) {
            Commission c = commissions.findByTicketId(ticket.id).orElseGet(Commission::new);
            c.ticketId = ticket.id;
            c.technicianId = ticket.technicianId;
            c.paymentId = p.id;
            c.amount = p.amount.multiply(new java.math.BigDecimal("0.10"));
            c.status = "PENDING";
            commissions.save(c);
        }
        if (status.equals("REFUNDED"))
            commissions.findByTicketId(ticket.id).ifPresent(c -> {
                c.status = "REVERSED";
                commissions.save(c);
            });
        event.status = "PROCESSED";
        event.processedAt = Instant.now();
        events.save(event);
        audit.record(null, "PAYMENT_WEBHOOK", "PAYMENT", p.id, null,
                Map.of("eventId", req.eventId(), "status", p.status), null);
        return Map.of("accepted", true, "duplicate", false, "paymentStatus", p.status);
    }

    public String sign(Requests.PaymentWebhook r) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            String message = r.eventId() + "|" + r.providerReference() + "|" + r.ticketId() + "|"
                    + r.amount().toPlainString() + "|" + r.status().toUpperCase(Locale.ROOT);
            return HexFormat.of().formatHex(mac.doFinal(message.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException("Unable to sign webhook", e);
        }
    }

    private boolean constantEquals(String a, String b) {
        return MessageDigest.isEqual(a.getBytes(StandardCharsets.UTF_8), b.getBytes(StandardCharsets.UTF_8));
    }
}
