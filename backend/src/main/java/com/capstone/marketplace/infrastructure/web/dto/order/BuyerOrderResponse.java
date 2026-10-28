package com.capstone.marketplace.infrastructure.web.dto.order;

import com.fasterxml.jackson.annotation.JsonAlias;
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
public class BuyerOrderResponse {

    private String id;
    private String requestStatus;
    private String paymentStatus;

    @JsonAlias({"items"})
    private List<BuyerOrderItemResponse> itens;

    private BigDecimal totalPrice;
    private Instant createdAt;
}
