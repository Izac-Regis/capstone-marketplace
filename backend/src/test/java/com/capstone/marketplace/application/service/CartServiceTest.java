package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.cart.AddCartItemCommand;
import com.capstone.marketplace.application.dto.cart.CartResult;
import com.capstone.marketplace.application.dto.cart.UpdateCartItemQuantityCommand;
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
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartServiceTest {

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
    @DisplayName("addItem: lança ConflictException quando produto está inativo")
    void addItem_inactiveProduct_throwsConflict() {
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE))
                .thenReturn(Optional.of(activeCart("cart-1", "buyer-1")));
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(product("prod-1", Product.ProductStatus.INACTIVE, 5)));

        assertThatThrownBy(() -> service.addItem("buyer-1", new AddCartItemCommand("prod-1", 1)))
                .isInstanceOf(ConflictException.class)
                .satisfies(ex -> assertThat(((ConflictException) ex).getCode()).isEqualTo("PRODUCT_UNAVAILABLE"));

        verify(cartItemRepository, never()).save(any());
    }

    @Test
    @DisplayName("addItem: lança ConflictException quando produto está sem estoque")
    void addItem_outOfStock_throwsConflict() {
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE))
                .thenReturn(Optional.of(activeCart("cart-1", "buyer-1")));
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(product("prod-1", Product.ProductStatus.ACTIVE, 0)));

        assertThatThrownBy(() -> service.addItem("buyer-1", new AddCartItemCommand("prod-1", 1)))
                .isInstanceOf(ConflictException.class)
                .satisfies(ex -> assertThat(((ConflictException) ex).getCode()).isEqualTo("PRODUCT_UNAVAILABLE"));

        verify(cartItemRepository, never()).save(any());
    }

    @Test
    @DisplayName("updateItemQuantity: lança ConflictException quando produto ficou inativo")
    void updateItemQuantity_inactiveProduct_throwsConflict() {
        Cart cart = activeCart("cart-1", "buyer-1");
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE)).thenReturn(Optional.of(cart));
        when(cartItemRepository.findByCartIdAndProductId("cart-1", "prod-1"))
                .thenReturn(Optional.of(CartItem.builder().id("i-1").cartId("cart-1").productId("prod-1").quantity(1).build()));
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(product("prod-1", Product.ProductStatus.INACTIVE, 5)));

        assertThatThrownBy(() -> service.updateItemQuantity("buyer-1", "prod-1", new UpdateCartItemQuantityCommand(2)))
                .isInstanceOf(ConflictException.class)
                .satisfies(ex -> assertThat(((ConflictException) ex).getCode()).isEqualTo("PRODUCT_UNAVAILABLE"));

        verify(cartItemRepository, never()).save(any());
    }

    @Test
    @DisplayName("addItem: adiciona produto ativo com estoque disponível")
    void addItem_activeProduct_addsItem() {
        Cart cart = activeCart("cart-1", "buyer-1");
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE)).thenReturn(Optional.of(cart));
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(product("prod-1", Product.ProductStatus.ACTIVE, 5)));
        when(cartItemRepository.findByCartIdAndProductId("cart-1", "prod-1")).thenReturn(Optional.empty());
        when(cartItemRepository.save(any(CartItem.class))).thenAnswer(inv -> inv.getArgument(0));
        when(cartRepository.save(any(Cart.class))).thenAnswer(inv -> inv.getArgument(0));
        when(cartItemRepository.findByCartId("cart-1")).thenReturn(List.of(
                CartItem.builder().id("i-1").cartId("cart-1").productId("prod-1").quantity(1).build()));

        CartResult result = service.addItem("buyer-1", new AddCartItemCommand("prod-1", 1));

        assertThat(result.items()).hasSize(1);
        assertThat(result.totalPrice()).isEqualByComparingTo("99.90");
        verify(cartItemRepository).save(any(CartItem.class));
    }

    private Cart activeCart(String id, String userId) {
        return Cart.builder()
                .id(id).userId(userId).status(Cart.CartStatus.ACTIVE)
                .createdAt(Instant.parse("2026-01-01T12:00:00Z"))
                .updatedAt(Instant.parse("2026-01-01T12:00:00Z"))
                .build();
    }

    private Product product(String id, Product.ProductStatus status, int stock) {
        return Product.builder()
                .id(id).sellerId("seller-1").name("Produto")
                .price(new BigDecimal("99.90")).stock(stock)
                .status(status)
                .build();
    }
}
