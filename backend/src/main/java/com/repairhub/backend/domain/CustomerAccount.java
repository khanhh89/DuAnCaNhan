package com.repairhub.backend.domain;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "customer_accounts")
public class CustomerAccount extends BaseEntity {
    @Column(name = "customer_id", nullable = false)
    public UUID customerId;
    @Column(name = "full_name", nullable = false, length = 160)
    public String fullName;
    @Column(nullable = false, unique = true, length = 10)
    public String phone;
    @Column(unique = true, length = 254)
    public String email;
    @Column(name = "password_hash", nullable = false)
    public String passwordHash;
    @Column(nullable = false)
    public boolean active = true;
}
