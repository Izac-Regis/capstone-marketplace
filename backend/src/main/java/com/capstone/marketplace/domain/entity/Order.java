package com.capstone.marketplace.domain.entity;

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

/**
 * Entidade de domínio – Pedido (Order).
 *
 * <p>Representa uma compra realizada. Contém o total consolidado
 * e os status do pedido e do pagamento.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "orders")
public class Order {

    @Id
    private String id;

    @Indexed
    private String buyerId;

    /** Total do pedido (Decimal128). */
    private BigDecimal total;

    private OrderStatus status;

    private PaymentStatus paymentStatus;

    @CreatedDate
    private Instant createdAt;

    // ── Enums ────────────────────────────────────

    public enum OrderStatus {
        PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED
    }

    public enum PaymentStatus {
        PENDING, APPROVED, REJECTED
    }
}
