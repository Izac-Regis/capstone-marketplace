package com.capstone.marketplace.presentation.dto.order;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record CheckoutResponse(
        String id,
        String buyerId,
        String requestStatus,
        String paymentStatus,
        String simulatedPaymentMethod,
        List<CheckoutOrderItemResponse> items,
        BigDecimal totalValue,
        Instant createdAt
) {
}
