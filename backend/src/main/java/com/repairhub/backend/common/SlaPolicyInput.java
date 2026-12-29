package com.repairhub.backend.common;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record SlaPolicyInput(java.util.UUID branchId, @NotNull TicketPriority priority, @Min(1) int targetMinutes,
        @Min(50) @Max(95) Integer warningThresholdPercent) {
}
