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
 * Entidade de domínio – Pagamento (Simulado).
 *
 * <p>Gateway mockado com flag obrigatória {@code simulated = true}.
 * Índice único em orderId garante 1 pagamento por pedido.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "payments")
public class Payment {

    @Id
    private String id;

    @Indexed(unique = true)
    private String orderId;

    @Indexed
    private String buyerId;

    /** Valor pago (Decimal128). */
    private BigDecimal amount;

    private PaymentMethod method;

    private PaymentStatus status;

    /** Flag obrigatória – sempre true neste projeto (pagamento simulado). */
    @Builder.Default
    private Boolean simulated = true;

    @CreatedDate
    private Instant createdAt;

    // ── Enums ────────────────────────────────────

    public enum PaymentMethod {
        CREDIT_CARD_MOCK, CREDIT_CARD, DEBIT_CARD, PIX, BOLETO
    }

    public enum PaymentStatus {
        PENDING, APPROVED, REJECTED
    }
}
