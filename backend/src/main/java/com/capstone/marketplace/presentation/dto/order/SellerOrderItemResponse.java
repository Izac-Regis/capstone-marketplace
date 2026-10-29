package com.capstone.marketplace.presentation.dto.order;

import java.math.BigDecimal;

public record SellerOrderItemResponse(
        String productId,
        String productNameSnapshot,
        Integer quantity,
        BigDecimal unitPriceSnapshot,
        BigDecimal subtotal
) {
}
