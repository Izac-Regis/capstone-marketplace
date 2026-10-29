package com.capstone.marketplace.presentation.dto.order;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record SellerOrderResponse(
        String requestId,
        Instant requestDate,
        String requestStatus,
        String paymentStatus,
        List<SellerOrderItemResponse> sellerItems,
        BigDecimal sellerSubtotal
) {
}
