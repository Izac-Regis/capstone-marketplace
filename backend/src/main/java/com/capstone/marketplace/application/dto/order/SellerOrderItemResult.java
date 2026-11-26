package com.capstone.marketplace.application.dto.order;

import java.math.BigDecimal;
import java.time.Instant;

public record SellerOrderItemResult(
        String productId,
        String productNameSnapshot,
        String productDescriptionSnapshot,
        String productImageUrlSnapshot,
        String productCategorySnapshot,
        Integer quantity,
        BigDecimal unitPriceSnapshot,
        BigDecimal subtotal,
        Instant snapshottedAt
) {
}
