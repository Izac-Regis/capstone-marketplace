package com.capstone.marketplace.application.dto.order;

import java.math.BigDecimal;

public record SellerOrderItemResult(
        String productId,
        String productNameSnapshot,
        Integer quantity,
        BigDecimal unitPriceSnapshot,
        BigDecimal subtotal
) {
}
