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
public class SellerOrderResponse {

    private String requestId;
    private Instant requestDate;
    private String requestStatus;
    private String paymentStatus;
    private List<SellerOrderItemResponse> sellerItems;
    private BigDecimal sellerSubtotal;
}
