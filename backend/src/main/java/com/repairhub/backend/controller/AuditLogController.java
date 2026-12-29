package com.repairhub.backend.controller;

import com.repairhub.backend.common.ApiResponse;
import com.repairhub.backend.domain.AuditLog;
import com.repairhub.backend.repository.AuditLogRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/v1/audit-logs")
@PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
public class AuditLogController {
    private final AuditLogRepository repo;

    public AuditLogController(AuditLogRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public ApiResponse<List<AuditLog>> list(@RequestParam(required = false) String entityType,
            @RequestParam(required = false) UUID entityId) {
        if (entityType != null && entityId != null) {
            return ApiResponse.ok(repo.findByEntityTypeAndEntityIdOrderByCreatedAtAsc(entityType, entityId));
        }
        return ApiResponse.ok(repo.findAll().stream()
                .sorted(Comparator.comparing((AuditLog a) -> a.createdAt).reversed())
                .limit(200)
                .toList());
    }
}
