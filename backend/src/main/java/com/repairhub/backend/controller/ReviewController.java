package com.repairhub.backend.controller;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.Review;
import com.repairhub.backend.repository.ReviewRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/v1/reviews")
@PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST','TECHNICIAN')")
public class ReviewController {
    private final ReviewRepository reviews;

    public ReviewController(ReviewRepository r) {
        reviews = r;
    }

    @GetMapping
    public ApiResponse<List<Review>> list(@RequestParam(required = false) Integer score) {
        return ApiResponse.ok(reviews.findAll().stream().filter(r -> score == null || r.score == score)
                .sorted(Comparator.comparing((Review r) -> r.submittedAt).reversed()).toList());
    }

    @GetMapping("/stats")
    public ApiResponse<Map<String, Object>> stats() {
        List<Review> all = reviews.findAll();
        double avg = all.isEmpty() ? 0.0 : all.stream().mapToInt(r -> r.score).average().orElse(0.0);
        Map<Integer, Long> dist = new TreeMap<>();
        for (int i = 1; i <= 5; i++) {
            final int s = i;
            dist.put(i, all.stream().filter(r -> r.score == s).count());
        }
        return ApiResponse.ok(Map.of("total", all.size(), "averageScore", avg, "distribution", dist));
    }
}
