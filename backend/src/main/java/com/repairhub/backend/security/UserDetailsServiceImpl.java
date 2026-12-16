package com.repairhub.backend.security;

import com.repairhub.backend.domain.User;
import com.repairhub.backend.repository.UserRepository;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

@Service
public class UserDetailsServiceImpl implements UserDetailsService {
    private final UserRepository users;

    public UserDetailsServiceImpl(UserRepository users) {
        this.users = users;
    }

    public UserDetails loadUserByUsername(String email) {
        User u = users.findByEmailIgnoreCaseAndDeletedAtIsNull(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        return org.springframework.security.core.userdetails.User.withUsername(u.email).password(u.passwordHash)
                .authorities("ROLE_" + u.role.name())
                .disabled(u.status != com.repairhub.backend.common.AccountStatus.ACTIVE).build();
    }
}
