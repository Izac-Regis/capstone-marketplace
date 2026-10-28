package com.capstone.marketplace.infrastructure.web.dto.review;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReviewResponse {

    private String id;
    private String productId;
    private ReviewAuthorSummary author;
    private Integer rate;
    private String comment;
    private Integer relevant;
    private Instant createdAt;
}
