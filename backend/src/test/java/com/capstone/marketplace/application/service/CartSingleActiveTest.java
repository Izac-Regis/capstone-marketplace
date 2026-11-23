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
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartSingleActiveTest {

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
    @DisplayName("getCart: reutiliza o carrinho ativo existente em vez de criar outro")
    void existingActiveCartIsReused() {
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE))
                .thenReturn(Optional.of(cart("cart-1", "buyer-1")));
        when(cartItemRepository.findByCartId("cart-1")).thenReturn(List.of());

        assertThat(service.getCart("buyer-1").id()).isEqualTo("cart-1");

        verify(cartRepository, never()).save(any());
    }

    @Test
    @DisplayName("getCart: cria apenas um carrinho ativo quando o usuário não possui um")
    void missingActiveCartCreatesExactlyOne() {
        Cart savedCart = cart("cart-1", "buyer-1");
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE))
                .thenReturn(Optional.empty(), Optional.of(savedCart));
        when(cartRepository.save(any(Cart.class))).thenAnswer(invocation -> {
            Cart cart = invocation.getArgument(0);
            cart.setId("cart-1");
            return cart;
        });
        when(cartItemRepository.findByCartId("cart-1")).thenReturn(List.of());

        assertThat(service.getCart("buyer-1").id()).isEqualTo("cart-1");
        assertThat(service.getCart("buyer-1").id()).isEqualTo("cart-1");

        verify(cartRepository, times(1)).save(any());
    }

    @Test
    @DisplayName("getCart: consulta sempre o status ACTIVE, nunca CHECKED_OUT")
    void activeStatusIsAlwaysUsedInLookup() {
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE))
                .thenReturn(Optional.empty());
        when(cartRepository.save(any(Cart.class))).thenAnswer(invocation -> {
            Cart cart = invocation.getArgument(0);
            cart.setId("cart-2");
            return cart;
        });
        when(cartItemRepository.findByCartId("cart-2")).thenReturn(List.of());

        service.getCart("buyer-1");

        verify(cartRepository).findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE);
        verify(cartRepository, never()).findByUserIdAndStatus("buyer-1", Cart.CartStatus.CHECKED_OUT);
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
