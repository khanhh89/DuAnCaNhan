package com.repairhub.backend.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "branches")
public class Branch extends BaseEntity {
    @Column(nullable = false)
    public String name;
    @Column(unique = true, nullable = false)
    public String code;
    public String address;
    public String phone;
    @Column(nullable = false)
    public boolean active = true;
}
