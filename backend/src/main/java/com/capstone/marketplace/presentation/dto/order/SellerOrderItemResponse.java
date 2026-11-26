package com.capstone.marketplace.presentation.dto.order;

import java.math.BigDecimal;
import java.time.Instant;

public record SellerOrderItemResponse(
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
