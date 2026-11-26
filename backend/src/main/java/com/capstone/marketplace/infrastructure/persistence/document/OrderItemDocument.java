package com.capstone.marketplace.infrastructure.persistence.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "order_items")
public class OrderItemDocument {

    @Id
    private String id;

    @Indexed
    private String orderId;

    private String productId;

    @Indexed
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
