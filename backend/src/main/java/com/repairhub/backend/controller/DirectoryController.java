package com.repairhub.backend.controller;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.*;
import com.repairhub.backend.security.CurrentUser;
import com.repairhub.backend.service.DirectoryService;
import com.repairhub.backend.repository.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.*;

@RestController
@RequestMapping("/api/v1")
public class DirectoryController {
    private final DirectoryService service;
    private final CurrentUser current;
    private final UserRepository users;
    private final CustomerRepository customers;
    private final DeviceRepository devices;
    private final BranchRepository branches;

    public DirectoryController(DirectoryService s, CurrentUser c, UserRepository u, CustomerRepository cr,
            DeviceRepository d, BranchRepository b) {
        service = s;
        current = c;
        users = u;
        customers = cr;
        devices = d;
        branches = b;
    }

    @GetMapping("/branches")
    public ApiResponse<List<Branch>> branches(@RequestParam(required = false) boolean includeInactive) {
        return ApiResponse.ok(includeInactive ? service.allBranches() : service.branches());
    }

    @PutMapping("/branches/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<Branch> updateBranch(@PathVariable UUID id, @RequestBody BranchInput r) {
        Branch b = branches.findById(id).orElseThrow(() -> DomainException.notFound("Branch"));
        if (r.name() != null && !r.name().isBlank())
            b.name = r.name().trim();
        if (r.code() != null && !r.code().isBlank())
            b.code = r.code().trim();
        if (r.address() != null)
            b.address = r.address();
        if (r.phone() != null)
            b.phone = r.phone();
        return ApiResponse.ok(branches.save(b));
    }

    @DeleteMapping("/branches/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> deleteBranch(@PathVariable UUID id) {
        Branch b = branches.findById(id).orElseThrow(() -> DomainException.notFound("Branch"));
        b.active = false;
        branches.save(b);
        return ApiResponse.ok(null);
    }

    @PostMapping("/branches")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<Branch> createBranch(@Valid @RequestBody BranchInput r) {
        return ApiResponse.ok(service.createBranch(r, current.get().id));
    }

    @PatchMapping("/branches/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Branch> setBranchActive(@PathVariable UUID id, @RequestParam boolean active) {
        return ApiResponse.ok(service.setBranchActive(id, active, current.get().id));
    }

    @GetMapping("/users")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<List<UserProfile>> users(@RequestParam(required = false) String q,
            @RequestParam(required = false) UserRole role) {
        User actor = current.get();
        return ApiResponse.ok(users.findByDeletedAtIsNullOrderByFullNameAsc().stream()
                .filter(u -> actor.role == UserRole.ADMIN || Objects.equals(u.branchId, actor.branchId))
                .filter(u -> q == null || u.fullName.toLowerCase(Locale.ROOT).contains(q.toLowerCase(Locale.ROOT))
                        || u.email.toLowerCase(Locale.ROOT).contains(q.toLowerCase(Locale.ROOT)))
                .filter(u -> role == null || u.role == role).map(UserProfile::from).toList());
    }

    @PostMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<UserProfile> createUser(@Valid @RequestBody Requests.CreateUser r) {
        return ApiResponse.ok(UserProfile.from(service.createUser(r, current.get().id)));
    }

    @PutMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<UserProfile> updateUser(@PathVariable UUID id, @Valid @RequestBody Requests.UserUpdate r) {
        return ApiResponse.ok(UserProfile.from(service.updateUser(id, r, current.get().id)));
    }

    @PatchMapping("/users/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<UserProfile> setUserActive(@PathVariable UUID id, @RequestParam boolean active) {
        return ApiResponse.ok(UserProfile.from(service.setUserActive(id, active, current.get().id)));
    }

    @DeleteMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> deleteUser(@PathVariable UUID id) {
        service.deleteUser(id, current.get().id);
        return ApiResponse.ok(null);
    }

    @GetMapping("/customers")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST','TECHNICIAN')")
    public ApiResponse<List<Customer>> customers(@RequestParam(required = false) String q) {
        return ApiResponse.ok(service.searchCustomers(q));
    }

    @PostMapping("/customers")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST')")
    public ApiResponse<Customer> addCustomer(@Valid @RequestBody Requests.CustomerInput r) {
        return ApiResponse.ok(service.createCustomer(r, current.get().id));
    }

    @PutMapping("/customers/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST')")
    public ApiResponse<Customer> updateCustomer(@PathVariable UUID id, @Valid @RequestBody Requests.CustomerInput r) {
        return ApiResponse.ok(service.updateCustomer(id, r, current.get().id));
    }

    @DeleteMapping("/customers/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<Void> deleteCustomer(@PathVariable UUID id) {
        service.deleteCustomer(id, current.get().id);
        return ApiResponse.ok(null);
    }

    @GetMapping("/customers/{id}/devices")
    public ApiResponse<List<Device>> devicesForCustomer(@PathVariable UUID id) {
        return ApiResponse.ok(service.customerDevices(id));
    }

    @GetMapping("/customers/{id}/history")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST','TECHNICIAN')")
    public ApiResponse<CustomerHistoryView> customerHistory(@PathVariable UUID id) {
        return ApiResponse.ok(service.customerHistory(id, current.get()));
    }

    @PostMapping("/devices")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST')")
    public ApiResponse<Device> addDevice(@Valid @RequestBody Requests.DeviceInput r) {
        return ApiResponse.ok(service.createDevice(r, current.get().id));
    }

    @GetMapping("/devices/{id}")
    public ApiResponse<Device> device(@PathVariable UUID id) {
        return ApiResponse.ok(devices.findById(id).orElseThrow(() -> DomainException.notFound("Device")));
    }

    @PostMapping("/devices/{id}/transfer")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST')")
    public ApiResponse<Device> transfer(@PathVariable UUID id, @RequestParam UUID customerId,
            @RequestParam String reason) {
        return ApiResponse.ok(service.transferDevice(id, customerId, reason, current.get().id));
    }
}
