package com.capstone.marketplace.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

/**
 * Solicitação de um usuário para se tornar vendedor. Precisa ser aprovada por um administrador.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SellerApplication {

    private String id;
    private String userId;
    private String storeName;
    private String description;
    private Status status;
    private String reviewedBy;
    private String rejectionReason;
    private Instant reviewedAt;
    private Instant createdAt;
    private Instant updatedAt;

    public enum Status {
        PENDING, APPROVED, REJECTED
    }
}

