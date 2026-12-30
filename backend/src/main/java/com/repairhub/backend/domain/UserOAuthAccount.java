package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "user_oauth_accounts")
public class UserOAuthAccount extends BaseEntity {
    @Column(name = "user_id", nullable = false)
    public UUID userId;
    @Column(nullable = false, length = 20)
    public String provider;
    @Column(name = "provider_user_id", nullable = false)
    public String providerUserId;
}
