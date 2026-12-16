package com.repairhub.backend.controller;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.*;
import com.repairhub.backend.security.CurrentUser;
import com.repairhub.backend.service.WarrantyService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/v1/warranties")
public class WarrantyController {
    private final WarrantyService service;
    private final CurrentUser current;

    public WarrantyController(WarrantyService s, CurrentUser c) {
        service = s;
        current = c;
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST')")
    public ApiResponse<Warranty> update(@PathVariable UUID id, @RequestParam(required = false) String status,
            @RequestParam(required = false) LocalDate endDate, @RequestParam String reason) {
        return ApiResponse.ok(service.update(id, status, endDate, reason, current.get().id));
    }

    @PostMapping("/{id}/claims")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST','TECHNICIAN')")
    public ApiResponse<WarrantyClaim> claim(@PathVariable UUID id, @RequestParam String issue,
            @RequestParam(required = false) UUID ticketId) {
        return ApiResponse.ok(service.createClaim(id, issue, ticketId, current.get().id));
    }

    @GetMapping("/{id}/claims")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST','TECHNICIAN')")
    public ApiResponse<List<WarrantyClaim>> claims(@PathVariable UUID id) {
        return ApiResponse.ok(service.claims(id, current.get().id));
    }

    @PatchMapping("/claims/{claimId}/resolve")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST','TECHNICIAN')")
    public ApiResponse<WarrantyClaim> resolve(@PathVariable UUID claimId, @RequestParam String resolution) {
        return ApiResponse.ok(service.resolveClaim(claimId, resolution, current.get().id));
    }
}
