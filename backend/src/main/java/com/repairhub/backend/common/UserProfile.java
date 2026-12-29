package com.repairhub.backend.common;

import java.time.Instant;
import java.util.UUID;

public record UserProfile(UUID id, String fullName, String email, String role, UUID branchId, String phone,
        String status, Instant lastLoginAt) {
    public UserProfile(UUID id, String fullName, String email, String role, UUID branchId) {
        this(id, fullName, email, role, branchId, null, "ACTIVE", null);
    }

    public static UserProfile from(com.repairhub.backend.domain.User u) {
        return new UserProfile(u.id, u.fullName, u.email, u.role.name(), u.branchId, u.phone,
                u.status == null ? "ACTIVE" : u.status.name(), u.lastLoginAt);
    }
}
