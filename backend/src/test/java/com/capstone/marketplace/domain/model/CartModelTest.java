package com.capstone.marketplace.domain.model;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;

class CartModelTest {

    @Test
    @DisplayName("Cart guarda identidade, dono, status e auditoria")
    void cartStoresOwnerStatusAndAuditFields() {
        Instant created = Instant.parse("2026-01-01T12:00:00Z");
        Instant updated = Instant.parse("2026-01-02T12:00:00Z");

        Cart cart = Cart.builder()
                .id("cart-1")
                .userId("buyer-1")
                .status(Cart.CartStatus.ACTIVE)
                .createdAt(created)
                .updatedAt(updated)
                .build();

        assertThat(cart.getId()).isEqualTo("cart-1");
        assertThat(cart.getUserId()).isEqualTo("buyer-1");
        assertThat(cart.getStatus()).isEqualTo(Cart.CartStatus.ACTIVE);
        assertThat(cart.getCreatedAt()).isEqualTo(created);
        assertThat(cart.getUpdatedAt()).isEqualTo(updated);
        assertThat(Arrays.stream(Cart.CartStatus.values()).map(Enum::name))
                .containsExactly("ACTIVE", "CHECKED_OUT", "ABANDONED");
    }

    @Test
    @DisplayName("CartItem guarda vínculo com carrinho, produto e quantidade")
    void cartItemStoresCartProductAndQuantity() {
        CartItem item = CartItem.builder()
                .id("item-1")
                .cartId("cart-1")
                .productId("prod-1")
                .quantity(3)
                .build();

        assertThat(item.getId()).isEqualTo("item-1");
        assertThat(item.getCartId()).isEqualTo("cart-1");
        assertThat(item.getProductId()).isEqualTo("prod-1");
        assertThat(item.getQuantity()).isEqualTo(3);

        Set<String> fields = Arrays.stream(CartItem.class.getDeclaredFields())
                .map(field -> field.getName())
                .collect(Collectors.toSet());
        assertThat(fields).containsExactlyInAnyOrder("id", "cartId", "productId", "quantity");
    }

    @Test
    @DisplayName("Cart e CartItem permitem construção sem argumentos e mutação via setters")
    void modelsSupportNoArgsConstructionAndSetters() {
        Cart cart = new Cart();
        cart.setUserId("buyer-2");
        cart.setStatus(Cart.CartStatus.ABANDONED);

        CartItem item = new CartItem();
        item.setCartId("cart-2");
        item.setQuantity(2);

        assertThat(cart.getUserId()).isEqualTo("buyer-2");
        assertThat(cart.getStatus()).isEqualTo(Cart.CartStatus.ABANDONED);
        assertThat(item.getCartId()).isEqualTo("cart-2");
        assertThat(item.getQuantity()).isEqualTo(2);
    }
}
