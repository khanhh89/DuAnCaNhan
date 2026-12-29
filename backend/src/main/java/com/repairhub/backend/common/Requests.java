package com.repairhub.backend.common;

import jakarta.validation.constraints.*;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.*;

public final class Requests {
        private Requests() {
        }

        public record Login(@Email @NotBlank String email, @NotBlank String password) {
        }

        public record Refresh(@NotBlank String refreshToken) {
        }

        public record CreateUser(@NotBlank String fullName, @Email @NotBlank String email,
                        @NotBlank @Size(min = 8) String password, @NotNull UserRole role, String phone, UUID branchId) {
        }

        public record UserUpdate(String fullName, @Email String email, String phone, UserRole role, UUID branchId) {
        }

        public record CustomerInput(@NotBlank String fullName, @NotBlank String phone, @Email String email,
                        String address,
                        String note) {
        }

        public record DeviceInput(@NotNull UUID customerId, String imei, String serialNumber, String brand,
                        String model,
                        String color, String deviceType, String conditionNote) {
        }

        public record EvidenceInput(@NotBlank String phase, @NotBlank String objectKey, String contentType,
                        String sha256,
                        String description) {
        }

        public record TicketInput(@NotNull UUID customerId, @NotNull UUID deviceId, @NotBlank String issueDescription,
                        String initialCondition, String accessories, String devicePassword, TicketPriority priority,
                        java.time.Instant expectedCompletionAt, List<EvidenceInput> evidences) {
        }

        public record Transition(@NotNull TicketStatus status, String note, Boolean beforeAfterVerified) {
        public Transition(TicketStatus status, String note) {
            this(status, note, null);
        }
    }

    public record NoteInput(@NotBlank String noteType, @NotBlank String content) {
    }

    public record UpdatePart(String name, String compatibleModel, String unit,
            @DecimalMin("0") BigDecimal unitPrice, @Min(0) Integer minStockQuantity, @Min(0) Integer warrantyMonths) {
    }

    public record ManualWarranty(@NotNull UUID ticketId, @Min(1) int warrantyMonths, String note) {
    }

        public record Assign(@NotNull UUID technicianId, @NotBlank String reason) {
        }

        public record QuoteLine(UUID partId, @NotBlank String description, @Min(1) int quantity,
                        @NotNull @DecimalMin("0") BigDecimal unitPrice) {
        }

        public record QuoteInput(@NotNull BigDecimal laborAmount, @NotNull BigDecimal discountAmount, String note,
                        List<@Valid QuoteLine> items) {
        }

        public record PortalLookup(@NotBlank String ticketCode,
                        @NotBlank @Pattern(regexp = "[0-9]{4}") String phoneLast4) {
        }

        public record ReviewInput(@Min(1) @Max(5) int score, String comment, String feedbackTags) {
        }

        public record PaymentWebhook(@NotBlank String eventId, @NotBlank String provider,
                        @NotBlank String providerReference, @NotNull UUID ticketId, @NotNull BigDecimal amount,
                        @NotBlank String status) {
        }

        public record StockAdjustment(@Min(1) int quantity, String reason) {
        }

        public record CreatePart(@NotBlank String sku, @NotBlank String name, String compatibleModel, String unit,
                        @DecimalMin("0") BigDecimal unitPrice, @Min(0) int stockQuantity, @Min(0) int warrantyMonths) {
        }

        public record UsePart(@NotNull UUID partId, @Min(1) int quantity) {
        }
}
