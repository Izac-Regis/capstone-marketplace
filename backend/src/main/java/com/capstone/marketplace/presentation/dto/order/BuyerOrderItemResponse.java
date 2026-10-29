package com.capstone.marketplace.presentation.dto.order;

import java.math.BigDecimal;

public record BuyerOrderItemResponse(
        String productId,
        String sellerId,
        String productNameSnapshot,
        BigDecimal unitPriceSnapshot,
        Integer quantity,
        BigDecimal subtotal
) {
}
