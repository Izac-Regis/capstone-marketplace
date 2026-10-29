package com.capstone.marketplace.application.dto.order;

import java.math.BigDecimal;

public record CheckoutItemResult(
        String productId,
        String buyerId,
        String productNameSnapshot,
        BigDecimal unitPriceSnapshot,
        Integer quantity,
        BigDecimal subtotal
) {
}
