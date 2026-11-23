package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.cart.CartResult;
import com.capstone.marketplace.domain.model.Cart;
import com.capstone.marketplace.domain.repository.CartItemRepository;
import com.capstone.marketplace.domain.repository.CartRepository;
import com.capstone.marketplace.domain.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartUserRelationshipTest {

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
    @DisplayName("getCart: cria carrinho vinculado ao usuário autenticado")
    void getCartCreatesCartLinkedToAuthenticatedUser() {
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE))
                .thenReturn(Optional.empty());
        when(cartRepository.save(any(Cart.class))).thenAnswer(invocation -> {
            Cart cart = invocation.getArgument(0);
            cart.setId("cart-1");
            return cart;
        });
        when(cartItemRepository.findByCartId("cart-1")).thenReturn(List.of());

        CartResult result = service.getCart("buyer-1");

        assertThat(result.id()).isEqualTo("cart-1");
        assertThat(result.userId()).isEqualTo("buyer-1");

        ArgumentCaptor<Cart> captor = ArgumentCaptor.forClass(Cart.class);
        verify(cartRepository).save(captor.capture());
        assertThat(captor.getValue().getUserId()).isEqualTo("buyer-1");
        assertThat(captor.getValue().getStatus()).isEqualTo(Cart.CartStatus.ACTIVE);
        assertThat(captor.getValue().getCreatedAt()).isEqualTo(Instant.parse("2026-01-01T12:00:00Z"));
    }

    @Test
    @DisplayName("getCart: retorna somente o carrinho ativo do usuário solicitado")
    void getCartReturnsOnlyCartOfRequestedUser() {
        Cart usersCart = cart("cart-1", "buyer-1");
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE))
                .thenReturn(Optional.of(usersCart));
        when(cartItemRepository.findByCartId("cart-1")).thenReturn(List.of());

        CartResult result = service.getCart("buyer-1");

        assertThat(result.id()).isEqualTo("cart-1");
        assertThat(result.userId()).isEqualTo("buyer-1");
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
