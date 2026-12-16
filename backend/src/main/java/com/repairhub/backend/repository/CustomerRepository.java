package com.repairhub.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
import com.repairhub.backend.domain.Customer;

public interface CustomerRepository extends JpaRepository<Customer, UUID> {
    Optional<Customer> findByPhone(String phone);
    List<Customer> findByActiveTrueOrderByFullNameAsc();
}
