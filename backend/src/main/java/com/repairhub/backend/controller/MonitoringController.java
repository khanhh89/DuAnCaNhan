package com.repairhub.backend.controller;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.*;
import com.repairhub.backend.repository.*;
import com.repairhub.backend.service.MonitoringScheduler;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/v1/monitoring")
@PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
public class MonitoringController {
    private final BacklogAlertRepository alerts;
    private final MonitoringScheduler scheduler;

    public MonitoringController(BacklogAlertRepository alerts, MonitoringScheduler scheduler) {
        this.alerts = alerts;
        this.scheduler = scheduler;
    }

    @GetMapping("/backlog-alerts")
    public ApiResponse<List<BacklogAlert>> backlogAlerts(@RequestParam(required = false) String status) {
        String st = (status == null || status.isBlank()) ? "OPEN" : status.toUpperCase(Locale.ROOT);
        return ApiResponse.ok(alerts.findByStatusOrderByNotifiedAtDesc(st));
    }

    @PostMapping("/backlog-alerts/{id}/acknowledge")
    public ApiResponse<BacklogAlert> acknowledge(@PathVariable UUID id) {
        BacklogAlert a = alerts.findById(id).orElseThrow(() -> DomainException.notFound("BacklogAlert"));
        a.status = "ACKNOWLEDGED";
        a.resolvedAt = Instant.now();
        return ApiResponse.ok(alerts.save(a));
    }

    @PostMapping("/scan")
    public ApiResponse<Void> triggerScan() {
        scheduler.scan();
        return ApiResponse.ok(null, "Scan completed");
    }
}
