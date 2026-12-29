package com.repairhub.backend.controller;

import com.repairhub.backend.common.*;
import com.repairhub.backend.security.CurrentUser;
import com.repairhub.backend.service.AuthService;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final AuthService auth;
    private final CurrentUser currentUser;

    public AuthController(AuthService auth, CurrentUser currentUser) {
        this.auth = auth;
        this.currentUser = currentUser;
    }

    @PostMapping("/login")
    public ApiResponse<AuthResult> login(@Valid @RequestBody Requests.Login r) {
        return ApiResponse.ok(auth.login(r));
    }

    @PostMapping("/refresh")
    public ApiResponse<AuthResult> refresh(@Valid @RequestBody Requests.Refresh r) {
        return ApiResponse.ok(auth.refresh(r.refreshToken()));
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout(@Valid @RequestBody Requests.Refresh r) {
        auth.logout(r.refreshToken());
        return ApiResponse.ok(null, "Logged out");
    }

    @GetMapping("/me")
    public ApiResponse<UserProfile> me() {
        return ApiResponse.ok(UserProfile.from(currentUser.get()));
    }
}
