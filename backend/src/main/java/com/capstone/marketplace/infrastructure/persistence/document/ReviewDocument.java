package com.capstone.marketplace.infrastructure.persistence.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "reviews")
@CompoundIndex(name = "idx_reviews_product_user_order_unique", def = "{'productId': 1, 'userId': 1, 'orderId': 1}", unique = true)
public class ReviewDocument {

    @Id
    private String id;

    @Indexed
    private String productId;

    private String orderId;

    @Indexed
    private String userId;

    private Integer rating;
    private String comment;

    @Builder.Default
    private Integer relevanceCount = 0;

    @CreatedDate
    private Instant createdAt;
}
