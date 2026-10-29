package com.capstone.marketplace.infrastructure.persistence.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "cart_items")
@CompoundIndex(name = "idx_cart_items_cart_product_unique", def = "{'cartId': 1, 'productId': 1}", unique = true)
public class CartItemDocument {

    @Id
    private String id;
    private String cartId;
    private String productId;
    private Integer quantity;
}
