package com.repairhub.backend.config;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.*;
import com.repairhub.backend.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.util.*;
import java.util.regex.Pattern;

@Component
public class DataInitializer implements ApplicationRunner {
    private static final Pattern STRONG_PASSWORD = Pattern.compile(
            "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{12,}$");
    private final BranchRepository branches;
    private final UserRepository users;
    private final PasswordEncoder passwords;
    private final String adminEmail, adminPassword;

    public DataInitializer(BranchRepository b, UserRepository u, PasswordEncoder e,
            @Value("${app.bootstrap.admin-email:admin@repairhub.vn}") String email,
            @Value("${app.bootstrap.admin-password:}") String pass) {
        branches = b;
        users = u;
        passwords = e;
        adminEmail = email;
        adminPassword = pass;
    }

    public void run(ApplicationArguments args) {
        String normalizedEmail = adminEmail == null ? "" : adminEmail.trim().toLowerCase(Locale.ROOT);
        if (normalizedEmail.isBlank())
            throw new IllegalStateException("BOOTSTRAP_ADMIN_EMAIL must be configured");

        Optional<User> existing = users.findByEmailIgnoreCase(normalizedEmail);
        if (existing.isPresent()) {
            User account = existing.get();
            if (account.deletedAt != null)
                throw new IllegalStateException("Bootstrap admin email belongs to a deleted account");
            if (account.role != UserRole.ADMIN)
                throw new IllegalStateException("Bootstrap admin email belongs to a non-ADMIN account");
        } else {
            validateBootstrapPassword(adminPassword);
        }

        Branch branch = branches.findByActiveTrueOrderByNameAsc().stream().findFirst()
                .orElseGet(this::createInitialBranch);
        if (existing.isEmpty()) {
            User u = new User();
            u.fullName = "RepairHub Administrator";
            u.email = normalizedEmail;
            u.passwordHash = passwords.encode(adminPassword);
            u.role = UserRole.ADMIN;
            u.branchId = branch.id;
            users.save(u);
        }
    }

    private void validateBootstrapPassword(String password) {
        if (password == null || !STRONG_PASSWORD.matcher(password).matches())
            throw new IllegalStateException(
                    "BOOTSTRAP_ADMIN_PASSWORD must be at least 12 characters and contain uppercase, lowercase, a digit, and a special character");
    }

    private Branch createInitialBranch() {
        Set<String> existingCodes = new HashSet<>();
        branches.findAll().stream().map(branch -> branch.code).filter(Objects::nonNull).forEach(existingCodes::add);
        String code = "MAIN";
        for (int suffix = 2; existingCodes.contains(code); suffix++)
            code = "MAIN-" + suffix;

        Branch branch = new Branch();
        branch.name = "Main Branch";
        branch.code = code;
        return branches.save(branch);
    }
}
