package com.repairhub.backend.repository; import org.springframework.data.jpa.repository.JpaRepository; import java.util.*; import java.time.Instant; import com.repairhub.backend.domain.*; import com.repairhub.backend.common.*; public interface BranchRepository extends JpaRepository<Branch, UUID> {
    List<Branch> findByActiveTrueOrderByNameAsc();

    List<Branch> findAllByOrderByNameAsc();

    Optional<Branch> findByCodeIgnoreCase(String code);
}
