package com.repairhub.backend.controller;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.Review;
import com.repairhub.backend.repository.ReviewRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/v1/reviews")
@PreAuthorize("hasAnyRole('ADMIN','MANAGER','RECEPTIONIST')")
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
}
