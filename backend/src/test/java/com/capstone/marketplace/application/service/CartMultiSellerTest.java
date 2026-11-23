package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.cart.AddCartItemCommand;
import com.capstone.marketplace.application.dto.cart.CartItemResult;
import com.capstone.marketplace.application.dto.cart.CartResult;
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
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartMultiSellerTest {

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
    @DisplayName("addItem: aceita produtos de vendedores diferentes no mesmo carrinho")
    void addItemAcceptsProductsFromDifferentSellersInSameCart() {
        CartItem itemA = CartItem.builder()
                .id("item-1").cartId("cart-1").productId("prod-1").quantity(2).build();
        CartItem itemB = CartItem.builder()
                .id("item-2").cartId("cart-1").productId("prod-2").quantity(3).build();
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE))
                .thenReturn(Optional.of(cart("cart-1", "buyer-1")));
        when(productRepository.findById("prod-1"))
                .thenReturn(Optional.of(product("prod-1", "seller-1", new BigDecimal("10.00"))));
        when(productRepository.findById("prod-2"))
                .thenReturn(Optional.of(product("prod-2", "seller-2", new BigDecimal("20.00"))));
        when(cartItemRepository.findByCartIdAndProductId("cart-1", "prod-1"))
                .thenReturn(Optional.empty());
        when(cartItemRepository.findByCartIdAndProductId("cart-1", "prod-2"))
                .thenReturn(Optional.empty());
        when(cartItemRepository.save(any(CartItem.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        when(cartItemRepository.findByCartId("cart-1")).thenReturn(List.of(itemA, itemB));

        service.addItem("buyer-1", new AddCartItemCommand("prod-1", 2));
        CartResult result = service.addItem("buyer-1", new AddCartItemCommand("prod-2", 3));

        assertThat(result.items()).hasSize(2);
        assertThat(result.items()).extracting(CartItemResult::sellerId)
                .containsExactlyInAnyOrder("seller-1", "seller-2");
        assertThat(result.items()).extracting(CartItemResult::productId)
                .containsExactlyInAnyOrder("prod-1", "prod-2");
        assertThat(result.totalPrice()).isEqualByComparingTo("80.00");
        verify(cartItemRepository, times(2)).save(any(CartItem.class));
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

    private Product product(String id, String sellerId, BigDecimal price) {
        return Product.builder()
                .id(id)
                .sellerId(sellerId)
                .name("Produto " + id)
                .price(price)
                .stock(10)
                .status(Product.ProductStatus.ACTIVE)
                .build();
    }
}
