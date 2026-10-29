package com.capstone.marketplace.application.dto.order;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record SellerOrderResult(
        String requestId,
        Instant requestDate,
        String requestStatus,
        String paymentStatus,
        List<SellerOrderItemResult> sellerItems,
        BigDecimal sellerSubtotal
) {
}
