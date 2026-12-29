package com.repairhub.backend.controller;

import com.repairhub.backend.common.*;
import com.repairhub.backend.domain.Review;
import com.repairhub.backend.service.PortalService;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import jakarta.servlet.http.HttpServletRequest;
import java.util.*;

@RestController
@RequestMapping("/api/v1/portal")
public class PortalController {
    private final PortalService portal;

    public PortalController(PortalService p) {
        portal = p;
    }

    private String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        return forwarded == null ? request.getRemoteAddr() : forwarded.split(",")[0].trim();
    }

    @PostMapping({"/lookup", "/tickets/lookup"})
    public ApiResponse<PortalTicketView> lookup(@Valid @RequestBody Requests.PortalLookup r,
            HttpServletRequest request) {
        return ApiResponse.ok(portal.lookup(r, clientIp(request)));
    }

    @PostMapping("/review")
    public ApiResponse<Review> review(@Valid @RequestBody ReviewRequest r, HttpServletRequest request) {
        return ApiResponse.ok(portal.submitReview(r.lookup(), r.review(), clientIp(request)));
    }

    @PostMapping("/quotation-response")
    public ApiResponse<PortalService.QuotationDecision> quote(@Valid @RequestBody QuoteResponse r,
            HttpServletRequest request) {
        return ApiResponse.ok(portal.decideQuote(r.lookup(), r.approved(), r.reason(), clientIp(request)));
    }

    @GetMapping("/warranty")
    public ApiResponse<List<PortalWarrantyView>> warranty(@RequestParam String identifier) {
        return ApiResponse.ok(portal.checkWarranty(identifier));
    }

    public record ReviewRequest(@Valid Requests.PortalLookup lookup, @Valid Requests.ReviewInput review) {
    }

    public record QuoteResponse(@Valid Requests.PortalLookup lookup, boolean approved, String reason) {
    }
}
