package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.cart.AddCartItemCommand;
import com.capstone.marketplace.application.dto.cart.CartResult;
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
import org.mockito.ArgumentCaptor;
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
class CartAddItemTest {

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
    @DisplayName("addItem: adiciona novo item ao carrinho ativo e calcula o total")
    void addItemCreatesNewItemAndCalculatesTotal() {
        CartItem savedItem = CartItem.builder()
                .id("item-1").cartId("cart-1").productId("prod-1").quantity(2).build();
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE))
                .thenReturn(Optional.of(cart("cart-1", "buyer-1")));
        when(productRepository.findById("prod-1"))
                .thenReturn(Optional.of(product("prod-1", new BigDecimal("10.00"), 5)));
        when(cartItemRepository.findByCartIdAndProductId("cart-1", "prod-1")).thenReturn(Optional.empty());
        when(cartItemRepository.save(any(CartItem.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(cartItemRepository.findByCartId("cart-1")).thenReturn(List.of(savedItem));

        CartResult result = service.addItem("buyer-1", new AddCartItemCommand("prod-1", 2));

        ArgumentCaptor<CartItem> captor = ArgumentCaptor.forClass(CartItem.class);
        verify(cartItemRepository).save(captor.capture());
        assertThat(captor.getValue().getCartId()).isEqualTo("cart-1");
        assertThat(captor.getValue().getProductId()).isEqualTo("prod-1");
        assertThat(captor.getValue().getQuantity()).isEqualTo(2);
        assertThat(result.items()).hasSize(1);
        assertThat(result.totalPrice()).isEqualByComparingTo("20.00");
    }

    @Test
    @DisplayName("addItem: rejeita produto em branco antes de acessar repositórios")
    void addItemRejectsBlankProductId() {
        assertThatThrownBy(() -> service.addItem("buyer-1", new AddCartItemCommand(" ", 1)))
                .isInstanceOf(BadRequestException.class)
                .satisfies(ex -> assertThat(((BadRequestException) ex).getCode()).isEqualTo("INVALID_PRODUCT"));
    }

    @Test
    @DisplayName("addItem: rejeita produto inexistente")
    void addItemRejectsUnknownProduct() {
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE))
                .thenReturn(Optional.of(cart("cart-1", "buyer-1")));
        when(productRepository.findById("missing")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.addItem("buyer-1", new AddCartItemCommand("missing", 1)))
                .isInstanceOf(ResourceNotFoundException.class)
                .satisfies(ex -> assertThat(((ResourceNotFoundException) ex).getCode())
                        .isEqualTo("PRODUCT_NOT_FOUND"));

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
