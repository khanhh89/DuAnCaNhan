package com.repairhub.backend.common;

public record AuthResult(String accessToken, String refreshToken, String tokenType, long expiresInSeconds,
        UserProfile user) {
}
