package com.repairhub.backend.controller;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.*;
import com.repairhub.backend.repository.*;
import com.repairhub.backend.security.CurrentUser;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/v1/notifications")
public class NotificationController {
    private final NotificationRepository notifications;
    private final CurrentUser current;

    public NotificationController(NotificationRepository n, CurrentUser c) {
        notifications = n;
        current = c;
    }

    @GetMapping
    public ApiResponse<Map<String, Object>> list() {
        UUID id = current.get().id;
        return ApiResponse.ok(Map.of("unreadCount", notifications.countByRecipientUserIdAndReadFalse(id), "items",
                notifications.findTop100ByRecipientUserIdOrderByCreatedAtDesc(id)));
    }

    @PatchMapping("/{id}/read")
    public ApiResponse<Void> read(@PathVariable UUID id) {
        Notification n = notifications.findByIdAndRecipientUserId(id, current.get().id)
                .orElseThrow(() -> DomainException.notFound("Notification"));
        n.read = true;
        n.readAt = java.time.Instant.now();
        notifications.save(n);
        return ApiResponse.ok(null);
    }

    @PostMapping("/read-all")
    public ApiResponse<Void> readAll() {
        List<Notification> list = notifications.findByRecipientUserIdAndReadFalse(current.get().id);
        list.forEach(n -> {
            n.read = true;
            n.readAt = java.time.Instant.now();
        });
        notifications.saveAll(list);
        return ApiResponse.ok(null);
    }
}
