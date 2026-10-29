package com.capstone.marketplace.presentation.dto.order;

import java.math.BigDecimal;

public record CheckoutOrderItemResponse(
        String productId,
        String buyerId,
        String productNameSnapshot,
        BigDecimal unitPriceSnapshot,
        Integer quantity,
        BigDecimal subtotal
) {
}
