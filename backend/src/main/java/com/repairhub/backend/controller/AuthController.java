package com.repairhub.backend.controller;

import com.repairhub.backend.common.*;
import com.repairhub.backend.security.CurrentUser;
import com.repairhub.backend.service.AuthService;
import com.repairhub.backend.service.SocialAuthService;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final AuthService auth;
    private final SocialAuthService socialAuth;
    private final CurrentUser currentUser;

    public AuthController(AuthService auth, SocialAuthService socialAuth, CurrentUser currentUser) {
        this.auth = auth;
        this.socialAuth = socialAuth;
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

    @PostMapping("/google")
    public ApiResponse<AuthResult> google(@Valid @RequestBody GoogleLoginRequest r) {
        return ApiResponse.ok(socialAuth.loginWithGoogle(r.idToken()));
    }

    @PostMapping("/facebook")
    public ApiResponse<AuthResult> facebook(@Valid @RequestBody FacebookLoginRequest r) {
        return ApiResponse.ok(socialAuth.loginWithFacebook(r.accessToken()));
    }

    @PostMapping("/apple")
    public ApiResponse<AuthResult> apple(@Valid @RequestBody AppleLoginRequest r) {
        return ApiResponse.ok(socialAuth.loginWithApple(r.idToken(), r.fullName()));
    }

    @PostMapping("/oauth/{provider}/callback")
    public ApiResponse<AuthResult> oauthCallback(@PathVariable String provider,
            @RequestBody OAuthCallbackRequest r) {
        return ApiResponse.ok(socialAuth.exchangeCodeAndLogin(
                provider, r.code(), r.redirectUri(), r.idToken(), r.fullName()));
    }

    public record OAuthCallbackRequest(String code, String redirectUri, String idToken, String fullName) {
    }

    public record GoogleLoginRequest(@NotBlank String idToken) {
    }

    public record FacebookLoginRequest(@NotBlank String accessToken) {
    }

    public record AppleLoginRequest(@NotBlank String idToken, String fullName) {
    }
}
