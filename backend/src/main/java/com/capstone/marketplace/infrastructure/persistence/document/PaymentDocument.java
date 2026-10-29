package com.capstone.marketplace.infrastructure.persistence.document;

import com.capstone.marketplace.domain.model.Payment;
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
@Document(collection = "payments")
public class PaymentDocument {

    @Id
    private String id;

    @Indexed(unique = true)
    private String orderId;

    @Indexed
    private String buyerId;

    private BigDecimal amount;
    private Payment.PaymentMethod method;
    private Payment.PaymentStatus status;

    @Builder.Default
    private Boolean simulated = true;

    @CreatedDate
    private Instant createdAt;
}
