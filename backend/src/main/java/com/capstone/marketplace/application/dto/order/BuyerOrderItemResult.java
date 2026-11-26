package com.capstone.marketplace.application.dto.order;

import java.math.BigDecimal;
import java.time.Instant;

public record BuyerOrderItemResult(
        String productId,
        String sellerId,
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
