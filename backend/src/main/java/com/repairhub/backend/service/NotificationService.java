package com.repairhub.backend.service;

import com.repairhub.backend.domain.*;
import com.repairhub.backend.repository.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class NotificationService {
    private final NotificationRepository repo;
    private final SimpMessagingTemplate ws;

    public NotificationService(NotificationRepository r, SimpMessagingTemplate w) {
        repo = r;
        ws = w;
    }

    public Notification create(UUID user, String type, String title, String content, UUID ref) {
        if (user == null)
            return null;
        Notification n = new Notification();
        n.recipientUserId = user;
        n.eventType = type;
        n.title = title;
        n.content = content;
        n.referenceId = ref;
        n.targetUrl = ref == null ? "/notifications" : "/tickets/" + ref;
        repo.save(n);
        try {
            ws.convertAndSend("/topic/users/" + user, n);
        } catch (Exception ignored) {
        }
        return n;
    }

    public void notifyRole(List<User> users, String role, String type, String title, String body, UUID ref) {
        users.stream().filter(
                u -> u.role.name().equals(role) && u.status == com.repairhub.backend.common.AccountStatus.ACTIVE)
                .forEach(u -> create(u.id, type, title, body, ref));
    }
}
