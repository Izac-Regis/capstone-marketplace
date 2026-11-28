package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.order.CheckoutCommand;
import com.capstone.marketplace.application.dto.order.CheckoutResult;
import com.capstone.marketplace.application.dto.product.ProductFilter;
import com.capstone.marketplace.application.dto.product.SortCriteria;
import com.capstone.marketplace.domain.exception.ConflictException;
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
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class OrderCheckoutConcurrencyTest {

    private static final Instant FIXED_NOW = Instant.parse("2026-01-01T12:00:00Z");

    @Test
    @DisplayName("concorrência: apenas N checkouts simultâneos vencem quando estoque é N e estoque nunca fica negativo")
    void checkout_concurrentBuyers_respectsStockAtomically() throws Exception {
        InMemoryProductRepository productRepo = new InMemoryProductRepository();
        productRepo.save(Product.builder()
                .id("prod-limited")
                .sellerId("seller-1")
                .name("Placa de Vídeo")
                .price(new BigDecimal("2000.00"))
                .stock(2)
                .status(Product.ProductStatus.ACTIVE)
                .build());

        InMemoryCartRepository cartRepo = new InMemoryCartRepository();
        InMemoryCartItemRepository cartItemRepo = new InMemoryCartItemRepository();
        InMemoryOrderRepository orderRepo = new InMemoryOrderRepository();
        InMemoryOrderItemRepository orderItemRepo = new InMemoryOrderItemRepository();
        InMemoryPaymentRepository paymentRepo = new InMemoryPaymentRepository();

        int buyersCount = 5;
        for (int i = 0; i < buyersCount; i++) {
            String buyerId = "buyer-" + i;
            Cart cart = cartRepo.save(Cart.builder().id("cart-" + i).userId(buyerId).status(Cart.CartStatus.ACTIVE).build());
            cartItemRepo.save(CartItem.builder().id("ci-" + i).cartId(cart.getId()).productId("prod-limited").quantity(1).build());
        }

        OrderService service = new OrderService(
                cartRepo, cartItemRepo, productRepo, orderRepo, orderItemRepo, paymentRepo,
                Clock.fixed(FIXED_NOW, ZoneOffset.UTC));

        ExecutorService pool = Executors.newFixedThreadPool(buyersCount);
        CountDownLatch ready = new CountDownLatch(buyersCount);
        CountDownLatch start = new CountDownLatch(1);
        AtomicInteger successes = new AtomicInteger();
        AtomicInteger conflicts = new AtomicInteger();
        List<Future<?>> futures = new ArrayList<>();

        for (int i = 0; i < buyersCount; i++) {
            final String buyerId = "buyer-" + i;
            futures.add(pool.submit(() -> {
                ready.countDown();
                start.await();
                try {
                    CheckoutResult result = service.checkout(buyerId, new CheckoutCommand("CREDIT_CARD_MOCK"));
                    if (result != null) {
                        successes.incrementAndGet();
                    }
                } catch (ConflictException ex) {
                    if ("INSUFFICIENT_STOCK".equals(ex.getCode())) {
                        conflicts.incrementAndGet();
                    } else {
                        throw ex;
                    }
                }
                return null;
            }));
        }

        ready.await();
        start.countDown();
        for (Future<?> f : futures) {
            f.get();
        }
        pool.shutdown();

        assertThat(successes.get()).isEqualTo(2);
        assertThat(conflicts.get()).isEqualTo(3);
        assertThat(productRepo.findById("prod-limited").orElseThrow().getStock()).isZero();
        assertThat(orderRepo.count()).isEqualTo(2);
        assertThat(paymentRepo.count()).isEqualTo(2);
    }

    @Test
    @DisplayName("atomicidade: falha no decremento do segundo item impede criação de pedido, pagamento e limpeza do carrinho")
    void checkout_failureOnSecondItemDecrement_doesNotPersistOrderOrEmptyCart() {
        InMemoryProductRepository productRepo = new InMemoryProductRepository();
        productRepo.save(Product.builder()
                .id("prod-1").sellerId("seller-1").name("Item 1")
                .price(new BigDecimal("50.00")).stock(5).status(Product.ProductStatus.ACTIVE).build());
        productRepo.save(Product.builder()
                .id("prod-2").sellerId("seller-2").name("Item 2")
                .price(new BigDecimal("60.00")).stock(1).status(Product.ProductStatus.ACTIVE).build());

        InMemoryCartRepository cartRepo = new InMemoryCartRepository();
        InMemoryCartItemRepository cartItemRepo = new InMemoryCartItemRepository();
        InMemoryOrderRepository orderRepo = new InMemoryOrderRepository();
        InMemoryOrderItemRepository orderItemRepo = new InMemoryOrderItemRepository();
        InMemoryPaymentRepository paymentRepo = new InMemoryPaymentRepository();

        Cart cart = cartRepo.save(Cart.builder().id("cart-1").userId("buyer-1").status(Cart.CartStatus.ACTIVE).build());
        cartItemRepo.save(CartItem.builder().id("ci-1").cartId(cart.getId()).productId("prod-1").quantity(1).build());
        cartItemRepo.save(CartItem.builder().id("ci-2").cartId(cart.getId()).productId("prod-2").quantity(2).build());

        OrderService service = new OrderService(
                cartRepo, cartItemRepo, productRepo, orderRepo, orderItemRepo, paymentRepo,
                Clock.fixed(FIXED_NOW, ZoneOffset.UTC));

        assertThatThrownBy(() -> service.checkout("buyer-1", new CheckoutCommand("CREDIT_CARD_MOCK")))
                .isInstanceOf(ConflictException.class)
                .satisfies(ex -> assertThat(((ConflictException) ex).getCode()).isEqualTo("INSUFFICIENT_STOCK"));

        assertThat(orderRepo.count()).isZero();
        assertThat(paymentRepo.count()).isZero();
        assertThat(cartItemRepo.findByCartId("cart-1")).hasSize(2);
        assertThat(productRepo.findById("prod-1").orElseThrow().getStock()).isEqualTo(5);
    }

    private static class InMemoryProductRepository implements ProductRepository {
        private final Map<String, Product> store = new ConcurrentHashMap<>();

        @Override
        public Optional<Product> findById(String id) {
            return Optional.ofNullable(store.get(id)).map(this::copy);
        }

        @Override
        public Optional<Product> findByIdAndStatus(String id, Product.ProductStatus status) {
            return findById(id).filter(p -> p.getStatus() == status);
        }

        @Override
        public PageResult<Product> findBySellerId(String sellerId, PageQuery pageQuery) {
            throw new UnsupportedOperationException();
        }

        @Override
        public PageResult<Product> findByFilter(ProductFilter filter, List<SortCriteria> sort, int page, int size) {
            throw new UnsupportedOperationException();
        }

        @Override
        public PageResult<Product> findByFilter(ProductFilter filter, Set<String> productIds,
                                                List<SortCriteria> sort, int page, int size) {
            throw new UnsupportedOperationException();
        }

        @Override
        public Product save(Product product) {
            Product copy = copy(product);
            store.put(copy.getId(), copy);
            return copy(copy);
        }

        @Override
        public synchronized boolean decrementStockIfAvailable(String productId, int quantity, Instant updatedAt) {
            Product current = store.get(productId);
            if (current == null || current.getStatus() != Product.ProductStatus.ACTIVE
                    || current.getStock() == null || current.getStock() < quantity) {
                return false;
            }
            current.setStock(current.getStock() - quantity);
            current.setUpdatedAt(updatedAt);
            return true;
        }

        private Product copy(Product p) {
            return Product.builder()
                    .id(p.getId()).sellerId(p.getSellerId()).name(p.getName())
                    .description(p.getDescription()).price(p.getPrice()).stock(p.getStock())
                    .images(p.getImages()).category(p.getCategory()).status(p.getStatus())
                    .createdAt(p.getCreatedAt()).updatedAt(p.getUpdatedAt()).build();
        }
    }

    private static class InMemoryCartRepository implements CartRepository {
        private final Map<String, Cart> store = new ConcurrentHashMap<>();

        @Override
        public Optional<Cart> findById(String id) {
            return Optional.ofNullable(store.get(id));
        }

        @Override
        public Optional<Cart> findByUserIdAndStatus(String userId, Cart.CartStatus status) {
            return store.values().stream()
                    .filter(c -> c.getUserId().equals(userId) && c.getStatus() == status)
                    .findFirst();
        }

        @Override
        public Cart save(Cart cart) {
            if (cart.getId() == null) cart.setId(UUID.randomUUID().toString());
            store.put(cart.getId(), cart);
            return cart;
        }
    }

    private static class InMemoryCartItemRepository implements CartItemRepository {
        private final Map<String, CartItem> store = new ConcurrentHashMap<>();

        @Override
        public List<CartItem> findByCartId(String cartId) {
            return store.values().stream().filter(i -> i.getCartId().equals(cartId)).toList();
        }

        @Override
        public Optional<CartItem> findByCartIdAndProductId(String cartId, String productId) {
            return store.values().stream()
                    .filter(i -> i.getCartId().equals(cartId) && i.getProductId().equals(productId))
                    .findFirst();
        }

        @Override
        public CartItem save(CartItem cartItem) {
            if (cartItem.getId() == null) cartItem.setId(UUID.randomUUID().toString());
            store.put(cartItem.getId(), cartItem);
            return cartItem;
        }

        @Override
        public void deleteByCartIdAndProductId(String cartId, String productId) {
            store.values().removeIf(i -> i.getCartId().equals(cartId) && i.getProductId().equals(productId));
        }

        @Override
        public void deleteByCartId(String cartId) {
            store.values().removeIf(i -> i.getCartId().equals(cartId));
        }
    }

    private static class InMemoryOrderRepository implements OrderRepository {
        private final Map<String, Order> store = new ConcurrentHashMap<>();

        @Override
        public Optional<Order> findById(String id) {
            return Optional.ofNullable(store.get(id));
        }

        @Override
        public Optional<Order> findByIdAndBuyerId(String id, String buyerId) {
            return Optional.ofNullable(store.get(id)).filter(o -> o.getBuyerId().equals(buyerId));
        }

        @Override
        public PageResult<Order> findByBuyerId(String buyerId, PageQuery pageQuery) {
            throw new UnsupportedOperationException();
        }

        @Override
        public PageResult<Order> findByIdIn(List<String> ids, PageQuery pageQuery) {
            throw new UnsupportedOperationException();
        }

        @Override
        public List<Order> findByBuyerIdAndStatus(String buyerId, Order.OrderStatus status) {
            throw new UnsupportedOperationException();
        }

        @Override
        public Order save(Order order) {
            if (order.getId() == null) order.setId(UUID.randomUUID().toString());
            store.put(order.getId(), order);
            return order;
        }

        int count() {
            return store.size();
        }
    }

    private static class InMemoryOrderItemRepository implements OrderItemRepository {
        private final List<OrderItem> store = new ArrayList<>();

        @Override
        public List<OrderItem> findByOrderId(String orderId) {
            return store.stream().filter(i -> i.getOrderId().equals(orderId)).toList();
        }

        @Override
        public List<OrderItem> findBySellerId(String sellerId) {
            return store.stream().filter(i -> i.getSellerId().equals(sellerId)).toList();
        }

        @Override
        public List<OrderItem> findByOrderIdAndSellerId(String orderId, String sellerId) {
            return store.stream().filter(i -> i.getOrderId().equals(orderId) && i.getSellerId().equals(sellerId)).toList();
        }

        @Override
        public List<OrderItem> findByProductId(String productId) {
            return store.stream().filter(i -> i.getProductId().equals(productId)).toList();
        }

        @Override
        public List<OrderItem> findByOrderIdIn(List<String> orderIds) {
            return store.stream().filter(i -> orderIds.contains(i.getOrderId())).toList();
        }

        @Override
        public synchronized List<OrderItem> saveAll(List<OrderItem> orderItems) {
            store.addAll(orderItems);
            return orderItems;
        }
    }

    private static class InMemoryPaymentRepository implements PaymentRepository {
        private final Map<String, Payment> store = new ConcurrentHashMap<>();

        @Override
        public Optional<Payment> findByOrderId(String orderId) {
            return store.values().stream().filter(p -> p.getOrderId().equals(orderId)).findFirst();
        }

        @Override
        public Payment save(Payment payment) {
            if (payment.getId() == null) payment.setId(UUID.randomUUID().toString());
            store.put(payment.getId(), payment);
            return payment;
        }

        int count() {
            return store.size();
        }
    }
}
