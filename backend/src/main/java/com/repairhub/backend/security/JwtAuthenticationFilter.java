package com.repairhub.backend.security;

import io.jsonwebtoken.Claims;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import com.repairhub.backend.repository.UserRepository;
import com.repairhub.backend.common.AccountStatus;
import java.io.IOException;
import java.time.Instant;
import java.util.UUID;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final JwtService jwt;
    private final UserDetailsService users;
    private final UserRepository userRepository;

    public JwtAuthenticationFilter(JwtService jwt, UserDetailsService users, UserRepository repo) {
        this.jwt = jwt;
        this.users = users;
        this.userRepository = repo;
    }

    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String h = request.getHeader("Authorization");
        if (h != null && h.startsWith("Bearer "))
            try {
                Claims c = jwt.parse(h.substring(7));
                String email = c.getSubject();
                UUID userId = UUID.fromString(c.get("uid", String.class));
                var user = userRepository.findById(userId).orElseThrow();
                Instant issued = c.getIssuedAt().toInstant();
                if (user.status != AccountStatus.ACTIVE
                        || user.tokensRevokedAt != null && !issued.isAfter(user.tokensRevokedAt))
                    throw new SecurityException("Session revoked");
                if (SecurityContextHolder.getContext().getAuthentication() == null) {
                    UserDetails u = users.loadUserByUsername(email);
                    UsernamePasswordAuthenticationToken a = new UsernamePasswordAuthenticationToken(u, null,
                            u.getAuthorities());
                    a.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(a);
                }
            } catch (Exception ignored) {
                SecurityContextHolder.clearContext();
            }
        chain.doFilter(request, response);
    }
}
