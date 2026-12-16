package com.repairhub.backend.controller;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.*;
import com.repairhub.backend.repository.*;
import com.repairhub.backend.security.CurrentUser;
import com.repairhub.backend.service.AuditService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@RestController
@RequestMapping("/api/v1/sla-policies")
@PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
public class SlaPolicyController {
    private final SlaPolicyRepository policies;
    private final AuditLogRepository audit;
    private final CurrentUser current;
    private final AuditService auditService;

    public SlaPolicyController(SlaPolicyRepository p, AuditLogRepository a, CurrentUser c, AuditService as) {
        policies = p;
        audit = a;
        current = c;
        auditService = as;
    }

    @GetMapping
    public ApiResponse<List<SlaPolicy>> list() {
        User actor = current.get();
        return ApiResponse.ok(policies.findAll().stream()
                .filter(policy -> actor.role == UserRole.ADMIN || policy.branchId == null
                        || Objects.equals(policy.branchId, actor.branchId))
                .sorted(Comparator.comparing((SlaPolicy policy) -> policy.branchId == null ? "" : policy.branchId.toString())
                        .thenComparing(policy -> policy.priority.name()))
                .toList());
    }

    @PostMapping
    @Transactional
    public ApiResponse<SlaPolicy> upsert(@Valid @RequestBody SlaPolicyInput r) {
        User actor = current.get();
        if (actor.role != UserRole.ADMIN
                && (r.branchId() == null || !Objects.equals(r.branchId(), actor.branchId)))
            throw DomainException.forbidden("Managers can only configure SLA policies for their own branch");
        Optional<SlaPolicy> existing = r.branchId() == null
                ? policies.findFirstByBranchIdIsNullAndPriorityAndActiveTrue(r.priority())
                : policies.findFirstByBranchIdAndPriorityAndActiveTrue(r.branchId(), r.priority());
        SlaPolicy p = existing.orElseGet(SlaPolicy::new);
        Map<String, Object> oldValue = null;
        if (p.id != null) {
            oldValue = new LinkedHashMap<>();
            oldValue.put("branchId", p.branchId);
            oldValue.put("priority", p.priority);
            oldValue.put("targetMinutes", p.targetMinutes);
            oldValue.put("active", p.active);
        }
        p.branchId = r.branchId();
        p.priority = r.priority();
        p.targetMinutes = r.targetMinutes();
        p.active = true;
        SlaPolicy saved = policies.save(p);
        auditService.record(actor.id, "SLA_POLICY_UPSERT", "SLA_POLICY", saved.id, oldValue,
                Map.of("branchId", saved.branchId == null ? "" : saved.branchId.toString(),
                        "priority", saved.priority, "targetMinutes", saved.targetMinutes, "active", saved.active),
                null);
        return ApiResponse.ok(saved);
    }

    @GetMapping("/audit")
    public ApiResponse<List<AuditLog>> audit(@RequestParam String entityType, @RequestParam UUID entityId) {
        if (!"SLA_POLICY".equalsIgnoreCase(entityType))
            throw DomainException.bad("Only SLA policy audit records can be queried here");
        SlaPolicy policy = policies.findById(entityId).orElseThrow(() -> DomainException.notFound("SLA policy"));
        User actor = current.get();
        if (actor.role != UserRole.ADMIN && policy.branchId != null
                && !Objects.equals(policy.branchId, actor.branchId))
            throw DomainException.notFound("SLA policy");
        return ApiResponse.ok(audit.findByEntityTypeAndEntityIdOrderByCreatedAtAsc("SLA_POLICY", entityId));
    }
}
