package com.repairhub.backend.repository;

import com.repairhub.backend.domain.UserOAuthAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface UserOAuthAccountRepository extends JpaRepository<UserOAuthAccount, UUID> {
    Optional<UserOAuthAccount> findByProviderAndProviderUserId(String provider, String providerUserId);
}
