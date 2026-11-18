package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.order.CheckoutCommand;
import com.capstone.marketplace.application.dto.order.CheckoutResult;
import com.capstone.marketplace.domain.exception.ConflictException;
import com.capstone.marketplace.domain.model.Cart;
import com.capstone.marketplace.domain.model.CartItem;
import com.capstone.marketplace.domain.model.Order;
import com.capstone.marketplace.domain.model.OrderItem;
import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.domain.repository.CartItemRepository;
import com.capstone.marketplace.domain.repository.CartRepository;
import com.capstone.marketplace.domain.repository.OrderItemRepository;
import com.capstone.marketplace.domain.repository.OrderRepository;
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
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock private CartRepository cartRepository;
    @Mock private CartItemRepository cartItemRepository;
    @Mock private ProductRepository productRepository;
    @Mock private OrderRepository orderRepository;
    @Mock private OrderItemRepository orderItemRepository;

    private OrderService service;

    @BeforeEach
    void setUp() {
        service = new OrderService(cartRepository, cartItemRepository, productRepository,
                orderRepository, orderItemRepository,
                Clock.fixed(Instant.parse("2026-01-01T12:00:00Z"), ZoneOffset.UTC));
    }

    @Test
    @DisplayName("checkout: lança ConflictException quando produto do carrinho está inativo")
    void checkout_inactiveProduct_throwsConflict() {
        Cart cart = Cart.builder().id("cart-1").userId("buyer-1").status(Cart.CartStatus.ACTIVE).build();
        CartItem item = CartItem.builder().id("ci-1").cartId("cart-1").productId("prod-1").quantity(1).build();
        Product inactive = Product.builder().id("prod-1").sellerId("seller-1").name("Produto")
                .price(new BigDecimal("50.00")).stock(10).status(Product.ProductStatus.INACTIVE).build();

        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE)).thenReturn(Optional.of(cart));
        when(cartItemRepository.findByCartId("cart-1")).thenReturn(List.of(item));
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(inactive));

        assertThatThrownBy(() -> service.checkout("buyer-1", new CheckoutCommand("CREDIT_CARD_MOCK")))
                .isInstanceOf(ConflictException.class)
                .satisfies(ex -> assertThat(((ConflictException) ex).getCode()).isEqualTo("PRODUCT_UNAVAILABLE"));

        verify(orderRepository, never()).save(any());
        verify(orderItemRepository, never()).saveAll(anyList());
        verify(productRepository, never()).save(any());
    }

    @Test
    @DisplayName("checkout: lança ConflictException quando estoque é insuficiente")
    void checkout_insufficientStock_throwsConflict() {
        Cart cart = Cart.builder().id("cart-1").userId("buyer-1").status(Cart.CartStatus.ACTIVE).build();
        CartItem item = CartItem.builder().id("ci-1").cartId("cart-1").productId("prod-1").quantity(3).build();
        Product product = Product.builder().id("prod-1").sellerId("seller-1").name("Produto")
                .price(new BigDecimal("50.00")).stock(2).status(Product.ProductStatus.ACTIVE).build();

        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE)).thenReturn(Optional.of(cart));
        when(cartItemRepository.findByCartId("cart-1")).thenReturn(List.of(item));
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(product));

        assertThatThrownBy(() -> service.checkout("buyer-1", new CheckoutCommand("CREDIT_CARD_MOCK")))
                .isInstanceOf(ConflictException.class)
                .satisfies(ex -> assertThat(((ConflictException) ex).getCode()).isEqualTo("INSUFFICIENT_STOCK"));

        verify(orderRepository, never()).save(any());
    }

    @Test
    @DisplayName("checkout: grava snapshot do produto no OrderItem, preservando histórico do pedido")
    void checkout_savesOrderItemSnapshotAndKeepsProductRecord() {
        Cart cart = Cart.builder().id("cart-1").userId("buyer-1").status(Cart.CartStatus.ACTIVE).build();
        CartItem cartItem = CartItem.builder().id("ci-1").cartId("cart-1").productId("prod-1").quantity(2).build();
        Product product = Product.builder().id("prod-1").sellerId("seller-1").name("Teclado RGB")
                .price(new BigDecimal("150.00")).stock(5).status(Product.ProductStatus.ACTIVE).build();

        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE)).thenReturn(Optional.of(cart));
        when(cartItemRepository.findByCartId("cart-1")).thenReturn(List.of(cartItem));
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(product));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setId("order-1");
            return o;
        });
        when(orderItemRepository.saveAll(anyList())).thenAnswer(inv -> inv.getArgument(0));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));
        when(cartRepository.save(any(Cart.class))).thenAnswer(inv -> inv.getArgument(0));

        CheckoutResult result = service.checkout("buyer-1", new CheckoutCommand("CREDIT_CARD_MOCK"));

        assertThat(result.id()).isEqualTo("order-1");
        assertThat(result.items()).hasSize(1);
        assertThat(result.items().get(0).productId()).isEqualTo("prod-1");
        assertThat(result.items().get(0).productNameSnapshot()).isEqualTo("Teclado RGB");
        assertThat(result.items().get(0).unitPriceSnapshot()).isEqualByComparingTo("150.00");
        assertThat(result.items().get(0).subtotal()).isEqualByComparingTo("300.00");

        ArgumentCaptor<List<OrderItem>> itemsCaptor = ArgumentCaptor.forClass(List.class);
        verify(orderItemRepository).saveAll(itemsCaptor.capture());
        OrderItem savedItem = itemsCaptor.getValue().get(0);
        assertThat(savedItem.getOrderId()).isEqualTo("order-1");
        assertThat(savedItem.getProductId()).isEqualTo("prod-1");
        assertThat(savedItem.getSellerId()).isEqualTo("seller-1");
        assertThat(savedItem.getProductName()).isEqualTo("Teclado RGB");
        assertThat(savedItem.getUnitPrice()).isEqualByComparingTo("150.00");
        assertThat(savedItem.getQuantity()).isEqualTo(2);
        assertThat(savedItem.getSubtotal()).isEqualByComparingTo("300.00");

        // Produto permanece como registro (atualizado com estoque/data), nunca removido por compra/inativação
        ArgumentCaptor<Product> productCaptor = ArgumentCaptor.forClass(Product.class);
        verify(productRepository).save(productCaptor.capture());
        Product savedProduct = productCaptor.getValue();
        assertThat(savedProduct.getId()).isEqualTo("prod-1");
        assertThat(savedProduct.getStatus()).isEqualTo(Product.ProductStatus.ACTIVE);
        assertThat(savedProduct.getStock()).isEqualTo(3);

        verify(cartItemRepository).deleteByCartId("cart-1");
    }

    @Test
    @DisplayName("checkout: snapshot do item permanece com nome/preço originais mesmo após inativação do produto")
    void checkout_snapshotSurvivesProductInactivation() {
        Cart cart = Cart.builder().id("cart-1").userId("buyer-1").status(Cart.CartStatus.ACTIVE).build();
        CartItem cartItem = CartItem.builder().id("ci-1").cartId("cart-1").productId("prod-1").quantity(1).build();
        Product product = Product.builder().id("prod-1").sellerId("seller-1").name("Mouse")
                .price(new BigDecimal("80.00")).stock(4).status(Product.ProductStatus.ACTIVE).build();

        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE)).thenReturn(Optional.of(cart));
        when(cartItemRepository.findByCartId("cart-1")).thenReturn(List.of(cartItem));
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(product));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setId("order-9");
            return o;
        });
        when(orderItemRepository.saveAll(anyList())).thenAnswer(inv -> inv.getArgument(0));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));
        when(cartRepository.save(any(Cart.class))).thenAnswer(inv -> inv.getArgument(0));

        CheckoutResult result = service.checkout("buyer-1", new CheckoutCommand("PIX_MOCK"));

        // Simula inativação posterior: o registro do produto continua existindo (estado alterado, não excluído)
        product.setStatus(Product.ProductStatus.INACTIVE);
        product.setName("Mouse Novo");
        product.setPrice(new BigDecimal("120.00"));

        assertThat(result.items().get(0).productNameSnapshot()).isEqualTo("Mouse");
        assertThat(result.items().get(0).unitPriceSnapshot()).isEqualByComparingTo("80.00");
        assertThat(product.getId()).isEqualTo("prod-1"); // registro preservado
        assertThat(product.getStatus()).isEqualTo(Product.ProductStatus.INACTIVE);
    }
}
