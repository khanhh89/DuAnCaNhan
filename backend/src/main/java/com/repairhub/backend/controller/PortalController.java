package com.repairhub.backend.controller;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.Customer;
import com.repairhub.backend.domain.CustomerAccount;
import com.repairhub.backend.domain.RepairTicket;
import com.repairhub.backend.domain.Review;
import com.repairhub.backend.repository.CustomerAccountRepository;
import com.repairhub.backend.repository.CustomerRepository;
import com.repairhub.backend.repository.RepairTicketRepository;
import com.repairhub.backend.service.PortalService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.servlet.http.HttpServletRequest;
import java.util.*;

@RestController
@RequestMapping("/api/v1/portal")
public class PortalController {
    private final PortalService portal;
    private final CustomerAccountRepository accounts;
    private final CustomerRepository customers;
    private final RepairTicketRepository tickets;
    private final PasswordEncoder encoder;

    public PortalController(PortalService p, CustomerAccountRepository accounts, CustomerRepository customers,
            RepairTicketRepository tickets, PasswordEncoder encoder) {
        portal = p;
        this.accounts = accounts;
        this.customers = customers;
        this.tickets = tickets;
        this.encoder = encoder;
    }

    private String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        return forwarded == null ? request.getRemoteAddr() : forwarded.split(",")[0].trim();
    }

    @PostMapping({"/lookup", "/tickets/lookup"})
    public ApiResponse<PortalTicketView> lookup(@Valid @RequestBody Requests.PortalLookup r,
            HttpServletRequest request) {
        return ApiResponse.ok(portal.lookup(r, clientIp(request)));
    }

    @PostMapping("/review")
    public ApiResponse<Review> review(@Valid @RequestBody ReviewRequest r, HttpServletRequest request) {
        return ApiResponse.ok(portal.submitReview(r.lookup(), r.review(), clientIp(request)));
    }

    @PostMapping("/quotation-response")
    public ApiResponse<PortalService.QuotationDecision> quote(@Valid @RequestBody QuoteResponse r,
            HttpServletRequest request) {
        return ApiResponse.ok(portal.decideQuote(r.lookup(), r.approved(), r.reason(), clientIp(request)));
    }

    @GetMapping("/warranty")
    public ApiResponse<List<PortalWarrantyView>> warranty(@RequestParam String identifier) {
        return ApiResponse.ok(portal.checkWarranty(identifier));
    }

    @PostMapping("/register")
    public ApiResponse<Map<String, Object>> register(@Valid @RequestBody CustomerRegister r) {
        String phone = r.phone().replaceAll("\\D", "");
        if (!phone.matches("0[0-9]{9}"))
            throw DomainException.bad("Số điện thoại phải gồm 10 chữ số bắt đầu bằng 0");
        if (accounts.findByPhone(phone).isPresent())
            throw DomainException.conflict("Số điện thoại đã được đăng ký tài khoản");
        String email = r.email() == null || r.email().isBlank() ? null : r.email().trim().toLowerCase(Locale.ROOT);
        if (email != null && accounts.findByEmailIgnoreCase(email).isPresent())
            throw DomainException.conflict("Email đã được đăng ký tài khoản");

        Customer c = customers.findByPhone(phone).orElseGet(() -> {
            Customer nc = new Customer();
            nc.fullName = r.fullName().trim();
            nc.phone = phone;
            nc.email = email;
            return customers.save(nc);
        });

        CustomerAccount acc = new CustomerAccount();
        acc.customerId = c.id;
        acc.fullName = r.fullName().trim();
        acc.phone = phone;
        acc.email = email;
        acc.passwordHash = encoder.encode(r.password());
        accounts.save(acc);

        return ApiResponse.ok(Map.of(
                "id", acc.id,
                "customerId", acc.customerId,
                "fullName", acc.fullName,
                "phone", acc.phone,
                "email", acc.email == null ? "" : acc.email));
    }

    @PostMapping("/login")
    public ApiResponse<Map<String, Object>> login(@Valid @RequestBody CustomerLogin r) {
        String key = r.identifier().trim();
        CustomerAccount acc = accounts.findByPhone(key.replaceAll("\\D", ""))
                .or(() -> accounts.findByEmailIgnoreCase(key))
                .orElseThrow(() -> DomainException.unauthorized("Tài khoản hoặc mật khẩu không chính xác"));
        if (!acc.active || !encoder.matches(r.password(), acc.passwordHash))
            throw DomainException.unauthorized("Tài khoản hoặc mật khẩu không chính xác");
        return ApiResponse.ok(Map.of(
                "id", acc.id,
                "customerId", acc.customerId,
                "fullName", acc.fullName,
                "phone", acc.phone,
                "email", acc.email == null ? "" : acc.email));
    }

    @GetMapping("/my-tickets")
    public ApiResponse<List<TicketView>> myTickets(@RequestParam UUID customerId) {
        List<TicketView> list = tickets.findAll().stream()
                .filter(t -> t.customerId.equals(customerId))
                .sorted(Comparator.comparing((RepairTicket t) -> t.receivedAt).reversed())
                .map(TicketView::from)
                .toList();
        return ApiResponse.ok(list);
    }

    public record CustomerRegister(@NotBlank String fullName, @NotBlank String phone, String email,
            @NotBlank String password) {
    }

    public record CustomerLogin(@NotBlank String identifier, @NotBlank String password) {
    }

    public record ReviewRequest(@Valid Requests.PortalLookup lookup, @Valid Requests.ReviewInput review) {
    }

    public record QuoteResponse(@Valid Requests.PortalLookup lookup, boolean approved, String reason) {
    }
}
