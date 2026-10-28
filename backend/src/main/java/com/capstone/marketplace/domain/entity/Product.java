package com.capstone.marketplace.domain.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.index.TextIndexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/**
 * Entidade de domínio – Produto.
 *
 * <p>Pertence exclusivamente a um vendedor (sellerId).
 * Utiliza soft-delete via status INACTIVE para preservar histórico de pedidos.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "products")
public class Product {

    @Id
    private String id;

    @Indexed
    private String sellerId;

    @TextIndexed(weight = 10)
    private String name;

    @TextIndexed(weight = 5)
    private String description;

    /** Preço unitário – deve ser > 0. Armazenado como Decimal128 no MongoDB. */
    private BigDecimal price;

    /** Estoque – inteiro >= 0. */
    private Integer stock;

    /** URLs de imagens (máximo 10). */
    private List<String> images;

    @Indexed
    private String category;

    /** ACTIVE = visível em buscas; INACTIVE = soft-deleted. */
    private ProductStatus status;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    // ── Enums ────────────────────────────────────

    public enum ProductStatus {
        ACTIVE, INACTIVE
    }
}
