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
 * Entidade de domínio – Voto de Relevância em Avaliação.
 *
 * <p>Permite que usuários votem se uma review é útil ou não.
 * Índice único composto garante 1 voto por review+usuário.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "review_votes")
@CompoundIndex(name = "idx_review_votes_review_user_unique", def = "{'reviewId': 1, 'userId': 1}", unique = true)
public class ReviewVote {

    @Id
    private String id;

    @Indexed
    private String reviewId;

    private String userId;

    @CreatedDate
    private Instant createdAt;
}
