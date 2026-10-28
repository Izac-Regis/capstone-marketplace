package com.capstone.marketplace.domain.entity;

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

/**
 * Entidade de domínio – Avaliação de Produto.
 *
 * <p>Apenas compradores verificados (com pedido CONFIRMED para o item)
 * podem avaliar. Índice único composto garante 1 review por
 * combinação produto+usuário+pedido.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "reviews")
@CompoundIndex(name = "idx_reviews_product_user_order_unique", def = "{'productId': 1, 'userId': 1, 'orderId': 1}", unique = true)
public class Review {

    @Id
    private String id;

    @Indexed
    private String productId;

    /** Pedido que comprova a compra. */
    private String orderId;

    /** Comprador verificado. */
    @Indexed
    private String userId;

    /** Nota de 1 a 5. */
    private Integer rating;

    /** Comentário opcional (max 1000 chars). */
    private String comment;

    /** Contagem desnormalizada de votos de relevância. */
    @Builder.Default
    private Integer relevanceCount = 0;

    @CreatedDate
    private Instant createdAt;
}
