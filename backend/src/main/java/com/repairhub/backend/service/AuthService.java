package com.repairhub.backend.service;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.*;
import com.repairhub.backend.repository.*;
import com.repairhub.backend.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.*;
import java.util.*;

@Service
public class AuthService {
    private final UserRepository users;
    private final RefreshTokenRepository refresh;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final AuditService audit;

    public AuthService(UserRepository u, RefreshTokenRepository r, PasswordEncoder e, JwtService j,
            AuditService audit) {
        users = u;
        refresh = r;
        encoder = e;
        jwt = j;
        this.audit = audit;
    }

    @Transactional
    public AuthResult login(Requests.Login req) {
        User u = users.findByEmailIgnoreCaseAndDeletedAtIsNull(req.email())
                .orElseThrow(() -> DomainException.unauthorized("Email hoặc mật khẩu không chính xác"));
        Instant now = Instant.now();
        if (u.status == AccountStatus.LOCKED && u.lockedUntil != null && !u.lockedUntil.isAfter(now)) {
            u.status = AccountStatus.ACTIVE;
            u.lockedUntil = null;
            u.failedLoginCount = 0;
            u.loginFailureWindowStart = null;
        }
        if (u.status == AccountStatus.DISABLED)
            throw DomainException.forbidden("Tài khoản đã bị vô hiệu hóa");
        if (u.status != AccountStatus.ACTIVE)
            throw DomainException.forbidden("Tài khoản của bạn đã bị khóa, vui lòng liên hệ Quản trị viên");
        if (u.loginFailureWindowStart == null
                || u.loginFailureWindowStart.isBefore(now.minus(Duration.ofMinutes(15)))) {
            u.loginFailureWindowStart = now;
            u.failedLoginCount = 0;
        }
        if (!encoder.matches(req.password(), u.passwordHash)) {
            u.failedLoginCount++;
            if (u.failedLoginCount >= 5) {
                u.lockedUntil = now.plus(Duration.ofMinutes(15));
                u.status = AccountStatus.LOCKED;
                audit.record(u.id, "ACCOUNT_AUTO_LOCKED", "USER", u.id, null, "LOCKED_15M", null);
            } else {
                audit.record(u.id, "LOGIN_FAILED", "USER", u.id, null, Map.of("failedCount", u.failedLoginCount), null);
            }
            users.save(u);
            throw DomainException.unauthorized("Email hoặc mật khẩu không chính xác");
        }
        u.failedLoginCount = 0;
        u.lockedUntil = null;
        u.loginFailureWindowStart = null;
        u.lastLoginAt = now;
        users.save(u);
        audit.record(u.id, "LOGIN_SUCCESS", "USER", u.id, null, Map.of("role", u.role.name()), null);
        return issue(u);
    }

    @Transactional
    public AuthResult refresh(String raw) {
        RefreshToken rt = refresh.findByTokenHashAndRevokedAtIsNull(jwt.hash(raw))
                .orElseThrow(() -> DomainException.unauthorized("Refresh token is invalid or revoked"));
        if (rt.expiresAt.isBefore(Instant.now())) {
            rt.revokedAt = Instant.now();
            refresh.save(rt);
            throw DomainException.unauthorized("Refresh token expired");
        }
        User u = users.findById(rt.userId).orElseThrow(() -> DomainException.unauthorized("User unavailable"));
        if (u.status != AccountStatus.ACTIVE)
            throw DomainException.forbidden("Account locked");
        rt.revokedAt = Instant.now();
        refresh.save(rt);
        return issue(u);
    }

    @Transactional
    public void logout(String raw) {
        refresh.findByTokenHashAndRevokedAtIsNull(jwt.hash(raw)).ifPresent(t -> {
            Instant now = Instant.now();
            t.revokedAt = now;
            refresh.save(t);
            users.findById(t.userId).ifPresent(u -> {
                u.tokensRevokedAt = now;
                users.save(u);
                audit.record(u.id, "LOGOUT", "USER", u.id, null, "LOGOUT", null);
            });
        });
    }

    private AuthResult issue(User u) {
        String access = jwt.create(u.id.toString(), u.email, u.role.name());
        String token = UUID.randomUUID() + "." + UUID.randomUUID();
        RefreshToken r = new RefreshToken();
        r.userId = u.id;
        r.tokenHash = jwt.hash(token);
        r.expiresAt = Instant.now().plus(Duration.ofDays(7));
        refresh.save(r);
        return new AuthResult(access, token, "Bearer", 1800, UserProfile.from(u));
    }
}
