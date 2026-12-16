package com.repairhub.backend.common;

import java.math.BigDecimal;

public record PortalQuoteItem(int version, String status, BigDecimal totalAmount, String note) {
}
