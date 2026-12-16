package com.repairhub.backend.security;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.User;
import com.repairhub.backend.repository.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class CurrentUser {
    private final UserRepository users;

    public CurrentUser(UserRepository u) {
        users = u;
    }

    public User get() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return users.findByEmailIgnoreCaseAndDeletedAtIsNull(email)
                .orElseThrow(() -> DomainException.unauthorized("User session is no longer active"));
    }
}
