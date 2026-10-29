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
public class Payment {

    private String id;
    private String orderId;
    private String buyerId;
    private BigDecimal amount;
    private PaymentMethod method;
    private PaymentStatus status;

    @Builder.Default
    private Boolean simulated = true;

    private Instant createdAt;

    public enum PaymentMethod {
        CREDIT_CARD_MOCK, CREDIT_CARD, DEBIT_CARD, PIX, BOLETO
    }

    public enum PaymentStatus {
        PENDING, APPROVED, REJECTED
    }
}
