package com.capstone.marketplace.domain.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;

/**
 * Entidade de domínio – Item do Pedido (Snapshot Imutável).
 *
 * <p>Armazena os dados comerciais (nome, preço, vendedor) no momento
 * exato da compra, garantindo imutabilidade conforme RN-019 e RN-020.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "order_items")
public class OrderItem {

    @Id
    private String id;

    @Indexed
    private String orderId;

    /** Referência ao produto original (para navegação). */
    private String productId;

    /** Vendedor no momento da compra (snapshot). */
    @Indexed
    private String sellerId;

    /** Nome do produto no momento da compra (snapshot imutável). */
    private String productName;

    /** Preço unitário no momento da compra (snapshot imutável). */
    private BigDecimal unitPrice;

    /** Quantidade comprada. */
    private Integer quantity;

    /** unitPrice × quantity (calculado no servidor). */
    private BigDecimal subtotal;
}
