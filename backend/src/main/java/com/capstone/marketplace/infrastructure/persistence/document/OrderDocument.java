package com.capstone.marketplace.infrastructure.persistence.document;

import com.capstone.marketplace.domain.model.Order;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "orders")
public class OrderDocument {

    @Id
    private String id;

    @Indexed
    private String buyerId;

    private BigDecimal total;
    private Order.OrderStatus status;
    private Order.PaymentStatus paymentStatus;

    @CreatedDate
    private Instant createdAt;
}
