package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.order.BuyerOrderResult;
import com.capstone.marketplace.application.dto.order.CheckoutCommand;
import com.capstone.marketplace.application.dto.order.CheckoutResult;
import com.capstone.marketplace.application.dto.order.SellerOrderResult;
import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.ConflictException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.model.Cart;
import com.capstone.marketplace.domain.model.CartItem;
import com.capstone.marketplace.domain.model.Order;
import com.capstone.marketplace.domain.model.OrderItem;
import com.capstone.marketplace.domain.model.Payment;
import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.domain.repository.CartItemRepository;
import com.capstone.marketplace.domain.repository.CartRepository;
import com.capstone.marketplace.domain.repository.OrderItemRepository;
import com.capstone.marketplace.domain.repository.OrderRepository;
import com.capstone.marketplace.domain.repository.PaymentRepository;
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
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.eq;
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
    @Mock private PaymentRepository paymentRepository;

    private static final Instant FIXED_NOW = Instant.parse("2026-01-01T12:00:00Z");

    private OrderService service;

    @BeforeEach
    void setUp() {
        service = new OrderService(cartRepository, cartItemRepository, productRepository,
                orderRepository, orderItemRepository, paymentRepository,
                Clock.fixed(FIXED_NOW, ZoneOffset.UTC));
    }

    @Test
    @DisplayName("checkout: lança BadRequestException quando carrinho está vazio")
    void checkout_emptyCart_throwsBadRequest() {
        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.checkout("buyer-1", new CheckoutCommand("CREDIT_CARD_MOCK")))
                .isInstanceOf(BadRequestException.class)
                .satisfies(ex -> assertThat(((BadRequestException) ex).getCode()).isEqualTo("EMPTY_CART"));

        verify(orderRepository, never()).save(any());
        verify(paymentRepository, never()).save(any());
    }

    @Test
    @DisplayName("checkout: lança BadRequestException quando método de pagamento é inválido")
    void checkout_invalidPaymentMethod_throwsBadRequest() {
        assertThatThrownBy(() -> service.checkout("buyer-1", new CheckoutCommand("CRYPTO_INVALID")))
                .isInstanceOf(BadRequestException.class)
                .satisfies(ex -> assertThat(((BadRequestException) ex).getCode()).isEqualTo("PAYMENT_METHOD_INVALID"));

        verify(cartRepository, never()).findByUserIdAndStatus(any(), any());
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
        verify(paymentRepository, never()).save(any());
        verify(productRepository, never()).decrementStockIfAvailable(any(), anyInt(), any());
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
        verify(paymentRepository, never()).save(any());
        verify(cartItemRepository, never()).deleteByCartId(any());
    }

    @Test
    @DisplayName("checkout: lança ConflictException quando preço foi alterado após revisão")
    void checkout_alteredPrice_throwsConflict() {
        Cart cart = Cart.builder().id("cart-1").userId("buyer-1").status(Cart.CartStatus.ACTIVE).build();
        CartItem item = CartItem.builder().id("ci-1").cartId("cart-1").productId("prod-1").quantity(2).build();
        Product product = Product.builder().id("prod-1").sellerId("seller-1").name("Teclado")
                .price(new BigDecimal("180.00")).stock(5).status(Product.ProductStatus.ACTIVE).build();

        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE)).thenReturn(Optional.of(cart));
        when(cartItemRepository.findByCartId("cart-1")).thenReturn(List.of(item));
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(product));

        CheckoutCommand command = new CheckoutCommand("CREDIT_CARD_MOCK", new BigDecimal("300.00"), false);

        assertThatThrownBy(() -> service.checkout("buyer-1", command))
                .isInstanceOf(ConflictException.class)
                .satisfies(ex -> assertThat(((ConflictException) ex).getCode()).isEqualTo("ALTERED_PRICE"));

        verify(productRepository, never()).decrementStockIfAvailable(any(), anyInt(), any());
        verify(orderRepository, never()).save(any());
        verify(paymentRepository, never()).save(any());
    }

    @Test
    @DisplayName("checkout: recusa simulada preserva carrinho e não debita estoque")
    void checkout_simulatedPaymentFailure_preservesCartAndStock() {
        Cart cart = Cart.builder().id("cart-1").userId("buyer-1").status(Cart.CartStatus.ACTIVE).build();
        CartItem item = CartItem.builder().id("ci-1").cartId("cart-1").productId("prod-1").quantity(1).build();
        Product product = Product.builder().id("prod-1").sellerId("seller-1").name("Teclado")
                .price(new BigDecimal("100.00")).stock(5).status(Product.ProductStatus.ACTIVE).build();

        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE)).thenReturn(Optional.of(cart));
        when(cartItemRepository.findByCartId("cart-1")).thenReturn(List.of(item));
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(product));

        CheckoutCommand command = new CheckoutCommand("CREDIT_CARD_MOCK", new BigDecimal("100.00"), true);

        assertThatThrownBy(() -> service.checkout("buyer-1", command))
                .isInstanceOf(ConflictException.class)
                .satisfies(ex -> assertThat(((ConflictException) ex).getCode()).isEqualTo("PAYMENT_REJECTED"));

        verify(productRepository, never()).decrementStockIfAvailable(any(), anyInt(), any());
        verify(orderRepository, never()).save(any());
        verify(cartItemRepository, never()).deleteByCartId(any());
    }

    @Test
    @DisplayName("checkout: se segundo item falha validação, nenhum estoque é decrementado")
    void checkout_secondItemFailsValidation_atomicNoDecrement() {
        Cart cart = Cart.builder().id("cart-1").userId("buyer-1").status(Cart.CartStatus.ACTIVE).build();
        CartItem item1 = CartItem.builder().id("ci-1").cartId("cart-1").productId("prod-1").quantity(1).build();
        CartItem item2 = CartItem.builder().id("ci-2").cartId("cart-1").productId("prod-2").quantity(5).build();
        Product p1 = Product.builder().id("prod-1").sellerId("seller-1").name("Item 1")
                .price(new BigDecimal("50.00")).stock(10).status(Product.ProductStatus.ACTIVE).build();
        Product p2 = Product.builder().id("prod-2").sellerId("seller-2").name("Item 2")
                .price(new BigDecimal("80.00")).stock(2).status(Product.ProductStatus.ACTIVE).build();

        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE)).thenReturn(Optional.of(cart));
        when(cartItemRepository.findByCartId("cart-1")).thenReturn(List.of(item1, item2));
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(p1));
        when(productRepository.findById("prod-2")).thenReturn(Optional.of(p2));

        assertThatThrownBy(() -> service.checkout("buyer-1", new CheckoutCommand("CREDIT_CARD_MOCK")))
                .isInstanceOf(ConflictException.class)
                .satisfies(ex -> assertThat(((ConflictException) ex).getCode()).isEqualTo("INSUFFICIENT_STOCK"));

        verify(productRepository, never()).decrementStockIfAvailable(any(), anyInt(), any());
        verify(orderRepository, never()).save(any());
        verify(paymentRepository, never()).save(any());
    }

    @Test
    @DisplayName("checkout: grava snapshot do produto, registra pagamento simulado e esvazia carrinho")
    void checkout_savesOrderItemSnapshotAndSimulatedPayment() {
        Cart cart = Cart.builder().id("cart-1").userId("buyer-1").status(Cart.CartStatus.ACTIVE).build();
        CartItem cartItem = CartItem.builder().id("ci-1").cartId("cart-1").productId("prod-1").quantity(2).build();
        Product product = Product.builder().id("prod-1").sellerId("seller-1").name("Teclado RGB")
                .description("Teclado com switches mecânicos")
                .images(List.of("https://cdn.example.com/teclado.png"))
                .category("Periféricos")
                .price(new BigDecimal("150.00")).stock(5).status(Product.ProductStatus.ACTIVE).build();

        when(cartRepository.findByUserIdAndStatus("buyer-1", Cart.CartStatus.ACTIVE)).thenReturn(Optional.of(cart));
        when(cartItemRepository.findByCartId("cart-1")).thenReturn(List.of(cartItem));
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(product));
        when(productRepository.decrementStockIfAvailable("prod-1", 2, FIXED_NOW)).thenReturn(true);
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setId("order-1");
            return o;
        });
        when(orderItemRepository.saveAll(anyList())).thenAnswer(inv -> inv.getArgument(0));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(cartRepository.save(any(Cart.class))).thenAnswer(inv -> inv.getArgument(0));

        CheckoutResult result = service.checkout("buyer-1", new CheckoutCommand("CREDIT_CARD_MOCK"));

        assertThat(result.id()).isEqualTo("order-1");
        assertThat(result.requestStatus()).isEqualTo("CONFIRMED");
        assertThat(result.paymentStatus()).isEqualTo("APPROVED");
        assertThat(result.simulatedPaymentMethod()).isEqualTo("CREDIT_CARD_MOCK");
        assertThat(result.totalValue()).isEqualByComparingTo("300.00");
        assertThat(result.items()).hasSize(1);
        assertThat(result.items().get(0).productId()).isEqualTo("prod-1");
        assertThat(result.items().get(0).productNameSnapshot()).isEqualTo("Teclado RGB");
        assertThat(result.items().get(0).productDescriptionSnapshot()).isEqualTo("Teclado com switches mecânicos");
        assertThat(result.items().get(0).productImageUrlSnapshot()).isEqualTo("https://cdn.example.com/teclado.png");
        assertThat(result.items().get(0).productCategorySnapshot()).isEqualTo("Periféricos");
        assertThat(result.items().get(0).unitPriceSnapshot()).isEqualByComparingTo("150.00");
        assertThat(result.items().get(0).subtotal()).isEqualByComparingTo("300.00");
        assertThat(result.items().get(0).snapshottedAt()).isEqualTo(FIXED_NOW);

        ArgumentCaptor<List<OrderItem>> itemsCaptor = ArgumentCaptor.forClass(List.class);
        verify(orderItemRepository).saveAll(itemsCaptor.capture());
        OrderItem savedItem = itemsCaptor.getValue().get(0);
        assertThat(savedItem.getOrderId()).isEqualTo("order-1");
        assertThat(savedItem.getProductId()).isEqualTo("prod-1");
        assertThat(savedItem.getSellerId()).isEqualTo("seller-1");
        assertThat(savedItem.getProductName()).isEqualTo("Teclado RGB");
        assertThat(savedItem.getProductDescription()).isEqualTo("Teclado com switches mecânicos");
        assertThat(savedItem.getProductImageUrl()).isEqualTo("https://cdn.example.com/teclado.png");
        assertThat(savedItem.getProductCategory()).isEqualTo("Periféricos");
        assertThat(savedItem.getUnitPrice()).isEqualByComparingTo("150.00");
        assertThat(savedItem.getQuantity()).isEqualTo(2);
        assertThat(savedItem.getSubtotal()).isEqualByComparingTo("300.00");
        assertThat(savedItem.getSnapshottedAt()).isEqualTo(FIXED_NOW);

        ArgumentCaptor<Payment> paymentCaptor = ArgumentCaptor.forClass(Payment.class);
        verify(paymentRepository).save(paymentCaptor.capture());
        Payment savedPayment = paymentCaptor.getValue();
        assertThat(savedPayment.getOrderId()).isEqualTo("order-1");
        assertThat(savedPayment.getBuyerId()).isEqualTo("buyer-1");
        assertThat(savedPayment.getAmount()).isEqualByComparingTo("300.00");
        assertThat(savedPayment.getMethod()).isEqualTo(Payment.PaymentMethod.CREDIT_CARD_MOCK);
        assertThat(savedPayment.getStatus()).isEqualTo(Payment.PaymentStatus.APPROVED);
        assertThat(savedPayment.getSimulated()).isTrue();

        verify(productRepository).decrementStockIfAvailable("prod-1", 2, FIXED_NOW);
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
        when(productRepository.decrementStockIfAvailable("prod-1", 1, FIXED_NOW)).thenReturn(true);
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setId("order-9");
            return o;
        });
        when(orderItemRepository.saveAll(anyList())).thenAnswer(inv -> inv.getArgument(0));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(cartRepository.save(any(Cart.class))).thenAnswer(inv -> inv.getArgument(0));

        CheckoutResult result = service.checkout("buyer-1", new CheckoutCommand("PIX"));

        product.setStatus(Product.ProductStatus.INACTIVE);
        product.setName("Mouse Novo");
        product.setPrice(new BigDecimal("120.00"));

        assertThat(result.items().get(0).productNameSnapshot()).isEqualTo("Mouse");
        assertThat(result.items().get(0).productImageUrlSnapshot()).isNull();
        assertThat(result.items().get(0).unitPriceSnapshot()).isEqualByComparingTo("80.00");
        assertThat(result.simulatedPaymentMethod()).isEqualTo("PIX");
        assertThat(product.getId()).isEqualTo("prod-1");
        assertThat(product.getStatus()).isEqualTo(Product.ProductStatus.INACTIVE);
    }

    @Test
    @DisplayName("getSellerOrders: divide itens logicamente por vendedor preservando o pedido original")
    void getSellerOrders_splitsItemsLogicallyPreservingOriginalOrder() {
        OrderItem sellerItem = OrderItem.builder()
                .id("oi-1").orderId("order-1").productId("prod-1").sellerId("seller-1")
                .productName("Teclado").unitPrice(new BigDecimal("100.00")).quantity(2)
                .subtotal(new BigDecimal("200.00")).build();
        Order order = Order.builder()
                .id("order-1").buyerId("buyer-1").total(new BigDecimal("500.00"))
                .status(Order.OrderStatus.CONFIRMED).paymentStatus(Order.PaymentStatus.APPROVED)
                .createdAt(FIXED_NOW).build();

        when(orderItemRepository.findBySellerId("seller-1")).thenReturn(List.of(sellerItem));
        when(orderRepository.findByIdIn(eq(List.of("order-1")), any(PageQuery.class)))
                .thenReturn(new PageResult<>(List.of(order), 0, 20, 1, 1));

        PageResult<SellerOrderResult> result = service.getSellerOrders("seller-1", 0, 20);

        assertThat(result.content()).hasSize(1);
        SellerOrderResult sellerOrder = result.content().get(0);
        assertThat(sellerOrder.requestId()).isEqualTo("order-1");
        assertThat(sellerOrder.sellerItems()).hasSize(1);
        assertThat(sellerOrder.sellerItems().get(0).productId()).isEqualTo("prod-1");
        assertThat(sellerOrder.sellerSubtotal()).isEqualByComparingTo("200.00");
        // Garante que o total global do pedido (500.00) e itens de outros vendedores não são expostos
        assertThat(sellerOrder.sellerSubtotal()).isNotEqualByComparingTo(order.getTotal());
    }

    @Test
    @DisplayName("getBuyerOrders e getBuyerOrderById: retorna pedidos do comprador e 404 para pedido inexistente")
    void getBuyerOrdersAndById_returnsOrdersAndThrowsWhenNotFound() {
        Order order = Order.builder()
                .id("order-1").buyerId("buyer-1").total(new BigDecimal("150.00"))
                .status(Order.OrderStatus.CONFIRMED).paymentStatus(Order.PaymentStatus.APPROVED)
                .createdAt(FIXED_NOW).build();
        OrderItem item = OrderItem.builder()
                .id("oi-1").orderId("order-1").productId("prod-1").sellerId("seller-1")
                .productName("Mouse").unitPrice(new BigDecimal("150.00")).quantity(1)
                .subtotal(new BigDecimal("150.00")).build();

        when(orderRepository.findByBuyerId(eq("buyer-1"), any(PageQuery.class)))
                .thenReturn(new PageResult<>(List.of(order), 0, 20, 1, 1));
        when(orderItemRepository.findByOrderIdIn(List.of("order-1"))).thenReturn(List.of(item));

        PageResult<BuyerOrderResult> page = service.getBuyerOrders("buyer-1", 0, 20);
        assertThat(page.content()).hasSize(1);
        assertThat(page.content().get(0).id()).isEqualTo("order-1");
        assertThat(page.content().get(0).itens()).hasSize(1);

        when(orderRepository.findByIdAndBuyerId("order-99", "buyer-1")).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.getBuyerOrderById("buyer-1", "order-99"))
                .isInstanceOf(ResourceNotFoundException.class)
                .satisfies(ex -> assertThat(((ResourceNotFoundException) ex).getCode()).isEqualTo("REQUEST_NOT_FOUND"));
    }

    @Test
    @DisplayName("getBuyerOrders: isola por comprador e preserva metadados de paginação e data")
    void getBuyerOrders_isolatesBuyerAndKeepsPaginationMetadata() {
        Order ownOrder = Order.builder()
                .id("order-1").buyerId("buyer-1").total(new BigDecimal("150.00"))
                .status(Order.OrderStatus.CONFIRMED).paymentStatus(Order.PaymentStatus.APPROVED)
                .createdAt(FIXED_NOW).build();

        when(orderRepository.findByBuyerId(eq("buyer-1"), any(PageQuery.class)))
                .thenReturn(new PageResult<>(List.of(ownOrder), 2, 20, 5, 95));
        when(orderItemRepository.findByOrderIdIn(List.of("order-1"))).thenReturn(List.of());

        PageResult<BuyerOrderResult> page = service.getBuyerOrders("buyer-1", 2, 20);

        assertThat(page.content()).extracting(BuyerOrderResult::id).containsExactly("order-1");
        assertThat(page.currentPage()).isEqualTo(2);
        assertThat(page.pageSize()).isEqualTo(20);
        assertThat(page.totalPages()).isEqualTo(5);
        assertThat(page.totalElements()).isEqualTo(95);
        assertThat(page.content().get(0).createdAt()).isEqualTo(FIXED_NOW);
        verify(orderRepository).findByBuyerId(eq("buyer-1"), any(PageQuery.class));
    }

    @Test
    @DisplayName("getBuyerOrderById: retorna pedido próprio com itens, total e data; nega pedido de outro comprador")
    void getBuyerOrderById_returnsOwnOrderAndRejectsForeignOrder() {
        OrderItem item = OrderItem.builder()
                .id("oi-1").orderId("order-1").productId("prod-1").sellerId("seller-1")
                .productName("Mouse").unitPrice(new BigDecimal("150.00")).quantity(1)
                .subtotal(new BigDecimal("150.00")).snapshottedAt(FIXED_NOW).build();
        Order order = Order.builder()
                .id("order-1").buyerId("buyer-1").total(new BigDecimal("150.00"))
                .status(Order.OrderStatus.CONFIRMED).paymentStatus(Order.PaymentStatus.APPROVED)
                .createdAt(FIXED_NOW).build();

        when(orderRepository.findByIdAndBuyerId("order-1", "buyer-1")).thenReturn(Optional.of(order));
        when(orderItemRepository.findByOrderId("order-1")).thenReturn(List.of(item));
        when(orderRepository.findByIdAndBuyerId("order-2", "buyer-1")).thenReturn(Optional.empty());

        BuyerOrderResult result = service.getBuyerOrderById("buyer-1", "order-1");

        assertThat(result.id()).isEqualTo("order-1");
        assertThat(result.requestStatus()).isEqualTo("CONFIRMED");
        assertThat(result.paymentStatus()).isEqualTo("APPROVED");
        assertThat(result.totalPrice()).isEqualByComparingTo("150.00");
        assertThat(result.createdAt()).isEqualTo(FIXED_NOW);
        assertThat(result.itens()).hasSize(1);
        assertThat(result.itens().get(0).productNameSnapshot()).isEqualTo("Mouse");
        assertThat(result.itens().get(0).snapshottedAt()).isEqualTo(FIXED_NOW);

        assertThatThrownBy(() -> service.getBuyerOrderById("buyer-1", "order-2"))
                .isInstanceOf(ResourceNotFoundException.class)
                .satisfies(ex -> assertThat(((ResourceNotFoundException) ex).getCode()).isEqualTo("REQUEST_NOT_FOUND"));
        verify(orderRepository).findByIdAndBuyerId("order-2", "buyer-1");
        verify(orderItemRepository).findByOrderId("order-1");
        verify(orderItemRepository, never()).findByOrderId("order-2");
    }
}
