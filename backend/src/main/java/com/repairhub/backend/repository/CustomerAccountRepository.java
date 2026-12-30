package com.repairhub.backend.repository;

import com.repairhub.backend.domain.CustomerAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface CustomerAccountRepository extends JpaRepository<CustomerAccount, UUID> {
    Optional<CustomerAccount> findByPhone(String phone);
    Optional<CustomerAccount> findByEmailIgnoreCase(String email);
}
