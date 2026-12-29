package com.repairhub.backend.service;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.*;
import com.repairhub.backend.repository.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.*;

@Service
public class DirectoryService {
    private final CustomerRepository customers;
    private final DeviceRepository devices;
    private final RepairTicketRepository tickets;
    private final WarrantyRepository warranties;
    private final UserRepository users;
    private final BranchRepository branches;
    private final OwnershipHistoryRepository ownership;
    private final AuditService audit;
    private final PasswordEncoder passwords;
    private final RefreshTokenRepository refreshTokens;

    public DirectoryService(CustomerRepository c, DeviceRepository d, RepairTicketRepository t, WarrantyRepository w,
            UserRepository u, BranchRepository b, OwnershipHistoryRepository o, AuditService a, PasswordEncoder p,
            RefreshTokenRepository rt) {
        customers = c;
        devices = d;
        tickets = t;
        warranties = w;
        users = u;
        branches = b;
        ownership = o;
        audit = a;
        passwords = p;
        refreshTokens = rt;
    }

    public List<Customer> searchCustomers(String q) {
        var activeCustomers = customers.findByActiveTrueOrderByFullNameAsc();
        if (q == null || q.isBlank())
            return activeCustomers;
        String query = q.trim().toLowerCase(Locale.ROOT);
        return activeCustomers.stream()
                .filter(customer -> customer.fullName.toLowerCase(Locale.ROOT).contains(query)
                        || customer.phone.contains(query))
                .toList();
    }

    public List<Device> customerDevices(UUID customerId) {
        customers.findById(customerId).orElseThrow(() -> DomainException.notFound("Customer"));
        return devices.findByCustomerId(customerId).stream().filter(device -> device.active).toList();
    }

    public CustomerHistoryView customerHistory(UUID customerId, User actor) {
        customers.findById(customerId).orElseThrow(() -> DomainException.notFound("Customer"));
        List<RepairTicket> visibleTickets = tickets.findAll().stream()
                .filter(ticket -> ticket.customerId.equals(customerId))
                .filter(ticket -> switch (actor.role) {
                    case ADMIN -> true;
                    case MANAGER, RECEPTIONIST -> Objects.equals(ticket.branchId, actor.branchId);
                    case TECHNICIAN -> actor.id.equals(ticket.technicianId);
                })
                .sorted(Comparator.comparing((RepairTicket ticket) -> ticket.receivedAt).reversed())
                .toList();
        Set<UUID> visibleTicketIds = visibleTickets.stream().map(ticket -> ticket.id).collect(java.util.stream.Collectors.toSet());
        List<Warranty> visibleWarranties = warranties.findAll().stream()
                .filter(warranty -> visibleTicketIds.contains(warranty.ticketId))
                .sorted(Comparator.comparing((Warranty warranty) -> warranty.endDate).reversed())
                .toList();
        return new CustomerHistoryView(visibleTickets.stream().map(TicketView::from).toList(), visibleWarranties);
    }

    @Transactional
    public Customer createCustomer(Requests.CustomerInput r, UUID actor) {
        String phone = normalizePhone(r.phone());
        if (customers.findByPhone(phone).isPresent())
            throw DomainException.conflict("Phone number already exists");
        Customer c = new Customer();
        c.fullName = r.fullName().trim();
        c.phone = phone;
        c.email = r.email();
        c.address = r.address();
        c.note = r.note();
        customers.save(c);
        audit.record(actor, "CREATE", "CUSTOMER", c.id, null, c, null);
        return c;
    }

    @Transactional
    public Customer updateCustomer(UUID id, Requests.CustomerInput r, UUID actor) {
        Customer c = customers.findById(id).orElseThrow(() -> DomainException.notFound("Customer"));
        String phone = normalizePhone(r.phone());
        customers.findByPhone(phone).filter(x -> !x.id.equals(id)).ifPresent(x -> {
            throw DomainException.conflict("Phone number already exists");
        });
        Customer old = new Customer();
        old.fullName = c.fullName;
        old.phone = c.phone;
        old.email = c.email;
        old.address = c.address;
        c.fullName = r.fullName().trim();
        c.phone = phone;
        c.email = r.email();
        c.address = r.address();
        c.note = r.note();
        customers.save(c);
        audit.record(actor, "UPDATE", "CUSTOMER", id, old, c, null);
        return c;
    }

    @Transactional
    public void deleteCustomer(UUID id, UUID actor) {
        Customer c = customers.findById(id).orElseThrow(() -> DomainException.notFound("Customer"));
        boolean open = tickets.findAll().stream().anyMatch(t -> t.customerId.equals(id) && t.active
                && !Set.of(TicketStatus.DELIVERED, TicketStatus.CANCELLED).contains(t.status));
        if (open)
            throw DomainException.conflict("Cannot deactivate a customer with an open repair ticket");
        c.active = false;
        customers.save(c);
        audit.record(actor, "SOFT_DELETE", "CUSTOMER", id, null, "inactive", null);
    }

    @Transactional
    public Device createDevice(Requests.DeviceInput r, UUID actor) {
        if ((r.imei() == null || r.imei().isBlank()) && (r.serialNumber() == null || r.serialNumber().isBlank()))
            throw DomainException.bad("IMEI or serial number is required");
        if (r.imei() != null && !r.imei().isBlank() && !r.imei().trim().matches("[0-9]{15}"))
            throw DomainException.bad("IMEI must contain exactly 15 digits");
        customers.findById(r.customerId()).orElseThrow(() -> DomainException.notFound("Customer"));
        if ((r.imei() != null && !r.imei().isBlank() && devices.findByImei(r.imei().trim()).isPresent())
                || (r.serialNumber() != null && !r.serialNumber().isBlank()
                        && devices.findBySerialNumber(r.serialNumber().trim()).isPresent()))
            throw DomainException.conflict("IMEI or serial number already belongs to a device");
        Device d = new Device();
        d.customerId = r.customerId();
        d.imei = blankNull(r.imei());
        d.serialNumber = blankNull(r.serialNumber());
        d.brand = r.brand();
        d.model = r.model();
        d.color = r.color();
        d.deviceType = r.deviceType();
        d.conditionNote = r.conditionNote();
        devices.save(d);
        audit.record(actor, "CREATE", "DEVICE", d.id, null, d, null);
        return d;
    }

    @Transactional
    public Device transferDevice(UUID id, UUID customerId, String reason, UUID actor) {
        Device d = devices.findById(id).orElseThrow(() -> DomainException.notFound("Device"));
        customers.findById(customerId).orElseThrow(() -> DomainException.notFound("Customer"));
        OwnershipHistory h = new OwnershipHistory();
        h.deviceId = id;
        h.fromCustomerId = d.customerId;
        h.toCustomerId = customerId;
        h.changedBy = actor;
        h.reason = reason;
        ownership.save(h);
        d.customerId = customerId;
        devices.save(d);
        audit.record(actor, "TRANSFER_OWNERSHIP", "DEVICE", id, h.fromCustomerId, customerId, null);
        return d;
    }

    public List<Branch> branches() {
        return branches.findByActiveTrueOrderByNameAsc();
    }

    public List<Branch> allBranches() {
        return branches.findAllByOrderByNameAsc();
    }

    @Transactional
    public Branch createBranch(BranchInput r, UUID actor) {
        String name = r.name() == null ? "" : r.name().trim();
        String code = r.code() == null ? "" : r.code().trim();
        if (name.isEmpty() || code.isEmpty())
            throw DomainException.bad("Branch name and code are required");
        if (branches.findByCodeIgnoreCase(code).isPresent())
            throw DomainException.conflict("Branch code already exists");
        Branch b = new Branch();
        b.name = name;
        b.code = code;
        b.address = blankNull(r.address());
        b.phone = blankNull(r.phone());
        branches.save(b);
        audit.record(actor, "CREATE", "BRANCH", b.id, null, b, null);
        return b;
    }

    @Transactional
    public Branch setBranchActive(UUID id, boolean active, UUID actor) {
        Branch b = branches.findById(id).orElseThrow(() -> DomainException.notFound("Branch"));
        if (!active) {
            long activeUsers = users.findByDeletedAtIsNullOrderByFullNameAsc().stream()
                    .filter(u -> id.equals(u.branchId) && u.status == AccountStatus.ACTIVE).count();
            if (activeUsers > 0)
                throw DomainException.conflict("Cannot suspend a branch that still has active staff");
        }
        b.active = active;
        branches.save(b);
        audit.record(actor, active ? "ACTIVATE" : "SUSPEND", "BRANCH", id, null, b.active, null);
        return b;
    }

    @Transactional
    public User createUser(Requests.CreateUser r, UUID actor) {
        if (r.password().length() < 8 || !r.password().matches(".*[A-Z].*") || !r.password().matches(".*[a-z].*")
                || !r.password().matches(".*[0-9].*"))
            throw DomainException.bad("Password must be 8+ characters with uppercase, lowercase and a digit");
        if (users.findByEmailIgnoreCaseAndDeletedAtIsNull(r.email()).isPresent())
            throw DomainException.conflict("Email already exists");
        User u = new User();
        u.fullName = r.fullName();
        u.email = r.email().toLowerCase(Locale.ROOT);
        u.passwordHash = passwords.encode(r.password());
        u.role = r.role();
        u.phone = r.phone();
        u.branchId = r.branchId();
        users.save(u);
        audit.record(actor, "CREATE", "USER", u.id, null, Map.of("email", u.email, "role", u.role), null);
        return u;
    }

    @Transactional
    public User setUserActive(UUID id, boolean active, UUID actor) {
        User u = users.findById(id).orElseThrow(() -> DomainException.notFound("User"));
        if (!active && id.equals(actor))
            throw DomainException.bad("You cannot lock your own account");
        if (!active && u.role == UserRole.ADMIN && users.findByDeletedAtIsNullOrderByFullNameAsc().stream()
                .filter(x -> x.role == UserRole.ADMIN && x.status == AccountStatus.ACTIVE).count() <= 1)
            throw DomainException.conflict("Cannot disable the only active administrator");
        if (!active && u.role == UserRole.TECHNICIAN) {
            List<String> openCodes = tickets.findAll().stream()
                    .filter(t -> id.equals(t.technicianId) && t.active
                            && !Set.of(TicketStatus.DELIVERED, TicketStatus.CANCELLED).contains(t.status))
                    .map(t -> t.ticketCode)
                    .toList();
            if (!openCodes.isEmpty())
                throw DomainException.conflict("Technician still has open tickets: " + String.join(", ", openCodes));
        }
        u.status = active ? AccountStatus.ACTIVE : AccountStatus.LOCKED;
        if (active)
            u.lockedUntil = null;
        else
            u.tokensRevokedAt = Instant.now();
        users.save(u);
        if (!active)
            refreshTokens.findByUserIdAndRevokedAtIsNull(id).forEach(t -> {
                t.revokedAt = Instant.now();
                refreshTokens.save(t);
            });
        audit.record(actor, active ? "UNLOCK" : "LOCK", "USER", id, null, u.status, null);
        return u;
    }

    @Transactional
    public User updateUser(UUID id, Requests.UserUpdate r, UUID actor) {
        User u = users.findById(id).orElseThrow(() -> DomainException.notFound("User"));
        if (r.email() != null) {
            String email = r.email().trim().toLowerCase(Locale.ROOT);
            users.findByEmailIgnoreCaseAndDeletedAtIsNull(email).filter(other -> !other.id.equals(id))
                    .ifPresent(other -> {
                        throw DomainException.conflict("Email already exists");
                    });
            u.email = email;
        }
        if (r.fullName() != null)
            u.fullName = r.fullName().trim();
        if (r.phone() != null)
            u.phone = r.phone();
        if (r.role() != null)
            u.role = r.role();
        if (r.branchId() != null)
            u.branchId = r.branchId();
        u.tokensRevokedAt = Instant.now();
        users.save(u);
        refreshTokens.findByUserIdAndRevokedAtIsNull(id).forEach(t -> {
            t.revokedAt = Instant.now();
            refreshTokens.save(t);
        });
        audit.record(actor, "UPDATE", "USER", id, null, Map.of("email", u.email, "role", u.role.name()), null);
        return u;
    }

    @Transactional
    public void deleteUser(UUID id, UUID actor) {
        User u = users.findById(id).orElseThrow(() -> DomainException.notFound("User"));
        if (id.equals(actor))
            throw DomainException.bad("You cannot delete your own account");
        if (u.role == UserRole.ADMIN && users.findByDeletedAtIsNullOrderByFullNameAsc().stream()
                .filter(x -> x.role == UserRole.ADMIN && x.deletedAt == null).count() <= 1)
            throw DomainException.conflict("Cannot delete the only administrator");
        u.deletedAt = Instant.now();
        u.status = AccountStatus.DISABLED;
        u.tokensRevokedAt = Instant.now();
        users.save(u);
        refreshTokens.findByUserIdAndRevokedAtIsNull(id).forEach(t -> {
            t.revokedAt = Instant.now();
            refreshTokens.save(t);
        });
        audit.record(actor, "SOFT_DELETE", "USER", id, null, "deleted", null);
    }

    private static String normalizePhone(String s) {
        String p = s == null ? "" : s.replaceAll("\\D", "");
        if (!p.matches("0[0-9]{9}"))
            throw DomainException.bad("Phone must be a 10-digit number beginning with 0");
        return p;
    }

    private static String blankNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
