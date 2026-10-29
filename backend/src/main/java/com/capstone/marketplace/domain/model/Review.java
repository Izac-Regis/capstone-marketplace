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
public class Review {

    private String id;
    private String productId;
    private String orderId;
    private String userId;
    private Integer rating;
    private String comment;

    @Builder.Default
    private Integer relevanceCount = 0;

    private Instant createdAt;
}
