package com.repairhub.backend.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.repairhub.backend.domain.AuditLog;
import com.repairhub.backend.repository.AuditLogRepository;
import com.repairhub.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import java.util.UUID;

@Service
public class AuditService {
    private final AuditLogRepository repo;
    private final UserRepository users;
    private final ObjectMapper mapper;

    public AuditService(AuditLogRepository r, UserRepository u, ObjectMapper m) {
        repo = r;
        users = u;
        mapper = m;
    }

    public void record(UUID actor, String action, String type, UUID id, Object oldValue, Object newValue, String ip) {
        AuditLog a = new AuditLog();
        a.actorId = actor;
        if (actor != null) {
            users.findById(actor).ifPresent(u -> a.actorRole = u.role != null ? u.role.name() : null);
        }
        a.action = action;
        a.entityType = type;
        a.entityId = id;
        a.ipAddress = ip;
        a.oldValue = encode(oldValue);
        a.newValue = encode(newValue);
        repo.save(a);
    }

    private String encode(Object o) {
        if (o == null)
            return null;
        try {
            return mapper.writeValueAsString(o);
        } catch (JsonProcessingException e) {
            return String.valueOf(o);
        }
    }
}
