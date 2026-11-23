package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.cart.AddCartItemCommand;
import com.capstone.marketplace.application.dto.cart.CartResult;
import com.capstone.marketplace.domain.exception.ConflictException;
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
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartIncrementQuantityTest {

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
    @DisplayName("addItem: soma a quantidade informada à quantidade já presente no carrinho")
    void addItemIncrementsExistingItemQuantity() {
        CartItem item = CartItem.builder()
                .id("item-1").cartId("cart-1").productId("prod-1").quantity(2).build();
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE))
                .thenReturn(Optional.of(cart("cart-1", "buyer-1")));
        when(productRepository.findById("prod-1"))
                .thenReturn(Optional.of(product("prod-1", new BigDecimal("10.00"), 10)));
        when(cartItemRepository.findByCartIdAndProductId("cart-1", "prod-1"))
                .thenReturn(Optional.of(item));
        when(cartItemRepository.save(any(CartItem.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(cartItemRepository.findByCartId("cart-1")).thenReturn(List.of(item));

        CartResult result = service.addItem("buyer-1", new AddCartItemCommand("prod-1", 3));

        assertThat(item.getQuantity()).isEqualTo(5);
        verify(cartItemRepository, times(1)).save(item);
        assertThat(result.items()).hasSize(1);
        assertThat(result.items().get(0).quantity()).isEqualTo(5);
        assertThat(result.totalPrice()).isEqualByComparingTo("50.00");
    }

    @Test
    @DisplayName("addItem: bloqueia incremento que ultrapassa o estoque disponível")
    void addItemRejectsIncrementAboveStock() {
        CartItem item = CartItem.builder()
                .id("item-1").cartId("cart-1").productId("prod-1").quantity(4).build();
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE))
                .thenReturn(Optional.of(cart("cart-1", "buyer-1")));
        when(productRepository.findById("prod-1"))
                .thenReturn(Optional.of(product("prod-1", new BigDecimal("10.00"), 5)));
        when(cartItemRepository.findByCartIdAndProductId("cart-1", "prod-1"))
                .thenReturn(Optional.of(item));

        assertThatThrownBy(() -> service.addItem("buyer-1", new AddCartItemCommand("prod-1", 3)))
                .isInstanceOf(ConflictException.class)
                .satisfies(ex -> assertThat(((ConflictException) ex).getCode())
                        .isEqualTo("PRODUCT_UNAVAILABLE"));

        assertThat(item.getQuantity()).isEqualTo(4);
        verify(cartItemRepository, never()).save(any());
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
