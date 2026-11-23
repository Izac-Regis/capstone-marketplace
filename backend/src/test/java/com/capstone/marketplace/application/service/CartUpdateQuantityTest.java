package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.cart.CartResult;
import com.capstone.marketplace.application.dto.cart.UpdateCartItemQuantityCommand;
import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.model.Cart;
import com.capstone.marketplace.domain.model.CartItem;
import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.domain.repository.CartItemRepository;
import com.capstone.marketplace.domain.repository.CartRepository;
import com.capstone.marketplace.domain.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartUpdateQuantityTest {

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
    @DisplayName("updateItemQuantity: define a quantidade final do item sem incrementar")
    void updateItemQuantitySetsAbsoluteQuantity() {
        CartItem item = CartItem.builder()
                .id("item-1").cartId("cart-1").productId("prod-1").quantity(1).build();
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE))
                .thenReturn(Optional.of(cart("cart-1", "buyer-1")));
        when(cartItemRepository.findByCartIdAndProductId("cart-1", "prod-1"))
                .thenReturn(Optional.of(item));
        when(productRepository.findById("prod-1"))
                .thenReturn(Optional.of(product("prod-1", new BigDecimal("10.00"), 10)));
        when(cartItemRepository.save(any(CartItem.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(cartItemRepository.findByCartId("cart-1")).thenReturn(List.of(item));

        CartResult result = service.updateItemQuantity(
                "buyer-1", "prod-1", new UpdateCartItemQuantityCommand(4));

        assertThat(item.getQuantity()).isEqualTo(4);
        verify(cartItemRepository).save(item);
        assertThat(result.items().get(0).quantity()).isEqualTo(4);
        assertThat(result.totalPrice()).isEqualByComparingTo("40.00");
    }

    @Test
    @DisplayName("updateItemQuantity: rejeita item inexistente no carrinho do usuário")
    void updateItemQuantityRejectsMissingItem() {
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE))
                .thenReturn(Optional.of(cart("cart-1", "buyer-1")));
        when(cartItemRepository.findByCartIdAndProductId("cart-1", "prod-9"))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.updateItemQuantity(
                "buyer-1", "prod-9", new UpdateCartItemQuantityCommand(2)))
                .isInstanceOf(ResourceNotFoundException.class)
                .satisfies(ex -> assertThat(((ResourceNotFoundException) ex).getCode())
                        .isEqualTo("ITEM_NOT_FOUND"));

        verify(cartItemRepository, never()).save(any());
    }

    @Test
    @DisplayName("updateItemQuantity: rejeita quantidade menor que um")
    void updateItemQuantityRejectsNonPositiveQuantity() {
        assertThatThrownBy(() -> service.updateItemQuantity(
                "buyer-1", "prod-1", new UpdateCartItemQuantityCommand(0)))
                .isInstanceOf(BadRequestException.class)
                .satisfies(ex -> assertThat(((BadRequestException) ex).getCode())
                        .isEqualTo("INVALID_QUANTITY"));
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

    private Product product(String id, BigDecimal price, int stock) {
        return Product.builder()
                .id(id)
                .sellerId("seller-1")
                .name("Produto")
                .price(price)
                .stock(stock)
                .status(Product.ProductStatus.ACTIVE)
                .build();
    }
}
