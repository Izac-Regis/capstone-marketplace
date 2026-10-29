package com.capstone.marketplace.presentation.dto.cart;

import java.math.BigDecimal;

public record CartItemResponse(
        String productId,
        String nameProduct,
        String sellerId,
        BigDecimal unitPrice,
        Integer quantity,
        BigDecimal subtotal
) {
}
