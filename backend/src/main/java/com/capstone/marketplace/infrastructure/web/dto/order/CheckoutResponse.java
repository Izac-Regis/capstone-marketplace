package com.capstone.marketplace.infrastructure.web.dto.order;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CheckoutResponse {

    private String id;
    private String buyerId;
    private String requestStatus;
    private String paymentStatus;
    private String simulatedPaymentMethod;
    private List<CheckoutOrderItemResponse> items;
    private BigDecimal totalValue;
    private Instant createdAt;
}
