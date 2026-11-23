package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.cart.AddCartItemCommand;
import com.capstone.marketplace.application.dto.cart.CartResult;
import com.capstone.marketplace.application.dto.cart.UpdateCartItemQuantityCommand;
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
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartItemLifecycleTest {

    @Mock
    private CartRepository cartRepository;
    @Mock
    private CartItemRepository cartItemRepository;
    @Mock
    private ProductRepository productRepository;

    private final Map<String, CartItem> items = new LinkedHashMap<>();
    private CartService service;

    @BeforeEach
    void setUp() {
        items.clear();
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE))
                .thenReturn(Optional.of(cart("cart-1", "buyer-1")));
        when(cartRepository.save(any(Cart.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(product("prod-1", 20)));
        when(cartItemRepository.findByCartIdAndProductId(anyString(), anyString()))
                .thenAnswer(invocation -> Optional.ofNullable(items.get(invocation.getArgument(1))));
        when(cartItemRepository.save(any(CartItem.class))).thenAnswer(invocation -> {
            CartItem item = invocation.getArgument(0);
            items.put(item.getProductId(), item);
            return item;
        });
        when(cartItemRepository.findByCartId(anyString()))
                .thenAnswer(invocation -> new ArrayList<>(items.values()));
        doAnswer(invocation -> {
            items.remove(invocation.getArgument(1));
            return null;
        }).when(cartItemRepository).deleteByCartIdAndProductId(anyString(), anyString());

        service = new CartService(cartRepository, cartItemRepository, productRepository,
                Clock.fixed(Instant.parse("2026-01-01T12:00:00Z"), ZoneOffset.UTC));
    }

    @Test
    @DisplayName("ciclo completo: incluir, incrementar, alterar e remover item do carrinho")
    void itemLifecycleAddIncrementUpdateAndRemove() {
        CartResult afterAdd = service.addItem("buyer-1", new AddCartItemCommand("prod-1", 1));
        assertThat(items).hasSize(1);
        assertThat(afterAdd.items().get(0).quantity()).isEqualTo(1);
        assertThat(afterAdd.totalPrice()).isEqualByComparingTo("10.00");

        CartResult afterIncrement = service.addItem("buyer-1", new AddCartItemCommand("prod-1", 2));
        assertThat(items).hasSize(1);
        assertThat(afterIncrement.items().get(0).quantity()).isEqualTo(3);
        assertThat(afterIncrement.totalPrice()).isEqualByComparingTo("30.00");

        CartResult afterUpdate = service.updateItemQuantity(
                "buyer-1", "prod-1", new UpdateCartItemQuantityCommand(5));
        assertThat(items).hasSize(1);
        assertThat(afterUpdate.items().get(0).quantity()).isEqualTo(5);
        assertThat(afterUpdate.totalPrice()).isEqualByComparingTo("50.00");

        service.removeItem("buyer-1", "prod-1");

        assertThat(items).isEmpty();
        CartResult afterRemove = service.getCart("buyer-1");
        assertThat(afterRemove.items()).isEmpty();
        assertThat(afterRemove.totalPrice()).isEqualByComparingTo("0.00");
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

    private Product product(String id, int stock) {
        return Product.builder()
                .id(id)
                .sellerId("seller-1")
                .name("Produto")
                .price(new BigDecimal("10.00"))
                .stock(stock)
                .status(Product.ProductStatus.ACTIVE)
                .build();
    }
}
