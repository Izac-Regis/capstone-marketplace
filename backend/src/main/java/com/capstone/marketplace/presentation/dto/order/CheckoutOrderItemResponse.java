package com.capstone.marketplace.presentation.dto.order;

import java.math.BigDecimal;
import java.time.Instant;

public record CheckoutOrderItemResponse(
        String productId,
        String buyerId,
        String productNameSnapshot,
        String productDescriptionSnapshot,
        String productImageUrlSnapshot,
        String productCategorySnapshot,
        BigDecimal unitPriceSnapshot,
        Integer quantity,
        BigDecimal subtotal,
        Instant snapshottedAt
) {
}
