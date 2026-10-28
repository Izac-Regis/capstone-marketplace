package com.capstone.marketplace.domain.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

/**
 * Entidade de domínio – Favorito.
 *
 * <p>Relação N:N entre usuário e produto. Índice único composto
 * garante que um usuário não pode favoritar o mesmo produto duas vezes.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "favorites")
@CompoundIndex(name = "idx_favorites_user_product_unique", def = "{'userId': 1, 'productId': 1}", unique = true)
public class Favorite {

    @Id
    private String id;

    private String userId;

    private String productId;

    @CreatedDate
    private Instant createdAt;
}
