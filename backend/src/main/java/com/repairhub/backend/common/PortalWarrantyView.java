package com.repairhub.backend.common;

import java.time.LocalDate;
import java.util.UUID;

public record PortalWarrantyView(String warrantyCode, String status, LocalDate startDate, LocalDate endDate,
        UUID deviceId) {
    public static PortalWarrantyView from(com.repairhub.backend.domain.Warranty warranty) {
        return new PortalWarrantyView(warranty.warrantyCode, warranty.status, warranty.startDate, warranty.endDate,
                warranty.deviceId);
    }
}
