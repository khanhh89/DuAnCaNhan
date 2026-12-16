package com.repairhub.backend.common;

import java.util.UUID;
import java.time.Instant;

public record UserProfile(UUID id, String fullName, String email, String role, UUID branchId, String phone,
        String status, Instant lastLoginAt) {
    public static UserProfile from(com.repairhub.backend.domain.User u) {
        return new UserProfile(u.id, u.fullName, u.email, u.role.name(), u.branchId, u.phone,
                u.status.name(), u.lastLoginAt);
    }
}
