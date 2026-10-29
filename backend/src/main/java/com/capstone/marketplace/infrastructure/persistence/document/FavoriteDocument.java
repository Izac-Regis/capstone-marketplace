package com.capstone.marketplace.infrastructure.persistence.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "favorites")
@CompoundIndex(name = "idx_favorites_user_product_unique", def = "{'userId': 1, 'productId': 1}", unique = true)
public class FavoriteDocument {

    @Id
    private String id;
    private String userId;
    private String productId;

    @CreatedDate
    private Instant createdAt;
}
