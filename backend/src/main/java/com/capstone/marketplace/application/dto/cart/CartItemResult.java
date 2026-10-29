package com.capstone.marketplace.application.dto.cart;

import java.math.BigDecimal;

public record CartItemResult(
        String productId,
        String nameProduct,
        String sellerId,
        BigDecimal unitPrice,
        Integer quantity,
        BigDecimal subtotal
) {
}
