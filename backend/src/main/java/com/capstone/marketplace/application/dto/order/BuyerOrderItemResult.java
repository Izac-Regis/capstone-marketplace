package com.capstone.marketplace.application.dto.order;

import java.math.BigDecimal;

public record BuyerOrderItemResult(
        String productId,
        String sellerId,
        String productNameSnapshot,
        BigDecimal unitPriceSnapshot,
        Integer quantity,
        BigDecimal subtotal
) {
}
