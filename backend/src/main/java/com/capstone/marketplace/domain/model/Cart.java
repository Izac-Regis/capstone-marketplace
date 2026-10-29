package com.capstone.marketplace.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Cart {

    private String id;
    private String userId;
    private CartStatus status;
    private Instant createdAt;
    private Instant updatedAt;

    public enum CartStatus {
        ACTIVE, CHECKED_OUT, ABANDONED
    }
}
