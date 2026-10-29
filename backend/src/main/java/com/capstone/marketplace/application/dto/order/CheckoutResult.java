package com.capstone.marketplace.application.dto.order;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record CheckoutResult(
        String id,
        String buyerId,
        String requestStatus,
        String paymentStatus,
        String simulatedPaymentMethod,
        List<CheckoutItemResult> items,
        BigDecimal totalValue,
        Instant createdAt
) {
}
