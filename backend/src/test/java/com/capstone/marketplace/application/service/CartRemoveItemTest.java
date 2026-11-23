package com.capstone.marketplace.application.service;

import com.capstone.marketplace.domain.model.Cart;
import com.capstone.marketplace.domain.repository.CartItemRepository;
import com.capstone.marketplace.domain.repository.CartRepository;
import com.capstone.marketplace.domain.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartRemoveItemTest {

    @Mock
    private CartRepository cartRepository;
    @Mock
    private CartItemRepository cartItemRepository;
    @Mock
    private ProductRepository productRepository;

    private CartService service;

    @BeforeEach
    void setUp() {
        service = new CartService(cartRepository, cartItemRepository, productRepository,
                Clock.fixed(Instant.parse("2026-01-01T12:00:00Z"), ZoneOffset.UTC));
    }

    @Test
    @DisplayName("removeItem: remove somente o produto informado do carrinho ativo do usuário")
    void removeItemDeletesOnlyRequestedItemFromActiveCart() {
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE))
                .thenReturn(Optional.of(cart("cart-1", "buyer-1")));

        assertThatCode(() -> service.removeItem("buyer-1", "prod-1")).doesNotThrowAnyException();

        verify(cartItemRepository).deleteByCartIdAndProductId("cart-1", "prod-1");
        verify(cartRepository, never()).save(any());
    }

    @Test
    @DisplayName("removeItem: é idempotente quando o usuário não possui carrinho ativo")
    void removeItemIsIdempotentWithoutActiveCart() {
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE))
                .thenReturn(Optional.empty());

        assertThatCode(() -> service.removeItem("buyer-1", "prod-1")).doesNotThrowAnyException();

        verify(cartItemRepository, never()).deleteByCartIdAndProductId(any(), any());
        verify(cartRepository, never()).save(any());
    }

    private Cart cart(String id, String userId) {
        return Cart.builder()
                .id(id)
                .userId(userId)
                .status(Cart.CartStatus.ACTIVE)
                .createdAt(Instant.parse("2026-01-01T12:00:00Z"))
                .updatedAt(Instant.parse("2026-01-01T12:00:00Z"))
                .build();
    }
}
