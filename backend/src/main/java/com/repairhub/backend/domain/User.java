package com.repairhub.backend.domain;

import jakarta.persistence.*;
import com.repairhub.backend.common.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "users")
public class User extends BaseEntity {
    @Column(nullable = false, length = 160)
    public String fullName;
    @Column(nullable = false, unique = true, length = 254)
    public String email;
    @Column(length = 32)
    public String phone;
    @Column(name = "avatar_url", columnDefinition = "text")
    public String avatarUrl;
    @Column(name = "password_hash")
    public String passwordHash;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    public UserRole role;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    public AccountStatus status = AccountStatus.ACTIVE;
    @Column(name = "failed_login_count", nullable = false)
    public int failedLoginCount;
    @Column(name = "locked_until")
    public Instant lockedUntil;
    @Column(name = "last_login_at")
    public Instant lastLoginAt;
    @Column(name = "tokens_revoked_at")
    public Instant tokensRevokedAt;
    @Column(name = "login_failure_window_start")
    public Instant loginFailureWindowStart;
    @Column(name = "branch_id")
    public UUID branchId;
    @Column(name = "deleted_at")
    public Instant deletedAt;
}
