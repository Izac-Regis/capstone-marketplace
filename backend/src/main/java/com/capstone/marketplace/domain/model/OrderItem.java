package com.capstone.marketplace.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderItem {

    private String id;
    private String orderId;
    private String productId;
    private String sellerId;
    private String productName;
    private String productDescription;
    private String productImageUrl;
    private String productCategory;
    private BigDecimal unitPrice;
    private Integer quantity;
    private BigDecimal subtotal;
    private Instant snapshottedAt;
}
