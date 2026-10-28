package com.capstone.marketplace.domain.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * Entidade de domínio – Item do Carrinho.
 *
 * <p>Índice único composto cartId+productId garante agrupamento
 * automático (RN-015): se o produto já está no carrinho, incrementa a quantidade.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "cart_items")
@CompoundIndex(name = "idx_cart_items_cart_product_unique", def = "{'cartId': 1, 'productId': 1}", unique = true)
public class CartItem {

    @Id
    private String id;

    private String cartId;

    private String productId;

    /** Quantidade >= 1. */
    private Integer quantity;
}
