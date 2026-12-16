package com.repairhub.backend.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "customers")
public class Customer extends BaseEntity {
    @Column(nullable = false, length = 160)
    public String fullName;
    @Column(nullable = false, unique = true, length = 10)
    public String phone;
    @Column(length = 254)
    public String email;
    public String address;
    @Column(columnDefinition = "text")
    public String note;
    @Column(nullable = false)
    public boolean active = true;
}
