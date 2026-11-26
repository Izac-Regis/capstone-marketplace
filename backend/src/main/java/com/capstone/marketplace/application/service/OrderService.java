package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.order.BuyerOrderItemResult;
import com.capstone.marketplace.application.dto.order.BuyerOrderResult;
import com.capstone.marketplace.application.dto.order.CheckoutCommand;
import com.capstone.marketplace.application.dto.order.CheckoutItemResult;
import com.capstone.marketplace.application.dto.order.CheckoutResult;
import com.capstone.marketplace.application.dto.order.SellerOrderItemResult;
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
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

public class OrderService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PaymentRepository paymentRepository;
    private final Clock clock;

    public OrderService(CartRepository cartRepository, CartItemRepository cartItemRepository,
                        ProductRepository productRepository, OrderRepository orderRepository,
                        OrderItemRepository orderItemRepository, PaymentRepository paymentRepository) {
        this(cartRepository, cartItemRepository, productRepository, orderRepository,
                orderItemRepository, paymentRepository, Clock.systemUTC());
    }

    public OrderService(CartRepository cartRepository, CartItemRepository cartItemRepository,
                        ProductRepository productRepository, OrderRepository orderRepository,
                        OrderItemRepository orderItemRepository, PaymentRepository paymentRepository,
                        Clock clock) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.paymentRepository = paymentRepository;
        this.clock = clock;
    }

    @Transactional
    public CheckoutResult checkout(String buyerId, CheckoutCommand command) {
        Payment.PaymentMethod paymentMethod = resolvePaymentMethod(command);

        Cart cart = cartRepository.findByUserIdAndStatus(buyerId, Cart.CartStatus.ACTIVE)
                .orElseThrow(() -> new BadRequestException("EMPTY_CART", "O carrinho está vazio."));
        List<CartItem> cartItems = cartItemRepository.findByCartId(cart.getId());
        if (cartItems.isEmpty()) {
            throw new BadRequestException("EMPTY_CART", "O carrinho está vazio.");
        }

        Instant now = Instant.now(clock);
        List<OrderItem> orderItems = new ArrayList<>();
        List<CheckoutItemResult> itemResults = new ArrayList<>();
        List<CartItem> validatedItems = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        for (CartItem cartItem : cartItems) {
            Product product = productRepository.findById(cartItem.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("PRODUCT_NOT_FOUND", "Produto não encontrado."));
            validatePurchasable(product, cartItem.getQuantity());

            BigDecimal unitPrice = product.getPrice();
            BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(cartItem.getQuantity()));
            total = total.add(subtotal);
            String imageUrl = product.getImages() == null || product.getImages().isEmpty()
                    ? null : product.getImages().get(0);

            validatedItems.add(cartItem);
            // Snapshot comercial do produto no momento da compra (preserva histórico do pedido)
            orderItems.add(OrderItem.builder()
                    .productId(product.getId())
                    .sellerId(product.getSellerId())
                    .productName(product.getName())
                    .productDescription(product.getDescription())
                    .productImageUrl(imageUrl)
                    .productCategory(product.getCategory())
                    .unitPrice(unitPrice)
                    .quantity(cartItem.getQuantity())
                    .subtotal(subtotal)
                    .snapshottedAt(now)
                    .build());
            itemResults.add(new CheckoutItemResult(
                    product.getId(),
                    buyerId,
                    product.getName(),
                    product.getDescription(),
                    imageUrl,
                    product.getCategory(),
                    unitPrice,
                    cartItem.getQuantity(),
                    subtotal,
                    now));
        }

        if (command != null && command.expectedTotal() != null
                && command.expectedTotal().compareTo(total) != 0) {
            throw new ConflictException("ALTERED_PRICE",
                    "O preço de um ou mais produtos foi atualizado. Revise o carrinho antes de confirmar.");
        }

        if (command != null && Boolean.TRUE.equals(command.simulateFailure())) {
            throw new ConflictException("PAYMENT_REJECTED",
                    "Pagamento simulado recusado. Nenhuma cobrança foi realizada.");
        }

        for (int i = 0; i < validatedItems.size(); i++) {
            CartItem cartItem = validatedItems.get(i);
            OrderItem item = orderItems.get(i);
            boolean decremented = productRepository.decrementStockIfAvailable(
                    cartItem.getProductId(), cartItem.getQuantity(), now);
            if (!decremented) {
                throw new ConflictException("INSUFFICIENT_STOCK",
                        "Estoque insuficiente para o produto: " + item.getProductName());
            }
        }

        Order order = Order.builder()
                .buyerId(buyerId)
                .total(total)
                .status(Order.OrderStatus.CONFIRMED)
                .paymentStatus(Order.PaymentStatus.APPROVED)
                .createdAt(now)
                .build();
        Order savedOrder = orderRepository.save(order);

        for (OrderItem item : orderItems) {
            item.setOrderId(savedOrder.getId());
        }
        orderItemRepository.saveAll(orderItems);

        Payment payment = Payment.builder()
                .orderId(savedOrder.getId())
                .buyerId(buyerId)
                .amount(total)
                .method(paymentMethod)
                .status(Payment.PaymentStatus.APPROVED)
                .simulated(true)
                .createdAt(now)
                .build();
        paymentRepository.save(payment);

        cart.setStatus(Cart.CartStatus.CHECKED_OUT);
        cart.setUpdatedAt(now);
        cartRepository.save(cart);
        cartItemRepository.deleteByCartId(cart.getId());

        return new CheckoutResult(
                savedOrder.getId(),
                buyerId,
                savedOrder.getStatus().name(),
                savedOrder.getPaymentStatus().name(),
                paymentMethod.name(),
                itemResults,
                total,
                savedOrder.getCreatedAt());
    }

    public PageResult<BuyerOrderResult> getBuyerOrders(String buyerId, int page, int size) {
        PageResult<Order> ordersPage = orderRepository.findByBuyerId(
                buyerId, new PageQuery(page, size, "createdAt,desc"));
        List<String> orderIds = ordersPage.content().stream().map(Order::getId).toList();
        Map<String, List<OrderItem>> itemsByOrderId = orderIds.isEmpty()
                ? Map.of()
                : orderItemRepository.findByOrderIdIn(orderIds).stream()
                        .collect(Collectors.groupingBy(OrderItem::getOrderId));

        List<BuyerOrderResult> content = ordersPage.content().stream()
                .map(order -> toBuyerOrderResult(order, itemsByOrderId.getOrDefault(order.getId(), List.of())))
                .toList();

        return new PageResult<>(
                content,
                ordersPage.currentPage(),
                ordersPage.pageSize(),
                ordersPage.totalPages(),
                ordersPage.totalElements());
    }

    public BuyerOrderResult getBuyerOrderById(String buyerId, String orderId) {
        Order order = orderRepository.findByIdAndBuyerId(orderId, buyerId)
                .orElseThrow(() -> new ResourceNotFoundException("REQUEST_NOT_FOUND", "Pedido não encontrado."));
        List<OrderItem> items = orderItemRepository.findByOrderId(order.getId());
        return toBuyerOrderResult(order, items);
    }

    public PageResult<SellerOrderResult> getSellerOrders(String sellerId, int page, int size) {
        List<OrderItem> sellerItems = orderItemRepository.findBySellerId(sellerId);
        if (sellerItems.isEmpty()) {
            return new PageResult<>(List.of(), page, size, 0, 0);
        }

        Map<String, List<OrderItem>> itemsByOrderId = sellerItems.stream()
                .collect(Collectors.groupingBy(OrderItem::getOrderId));
        List<String> orderIds = new ArrayList<>(itemsByOrderId.keySet());

        PageResult<Order> ordersPage = orderRepository.findByIdIn(
                orderIds, new PageQuery(page, size, "createdAt,desc"));

        List<SellerOrderResult> content = ordersPage.content().stream()
                .map(order -> toSellerOrderResult(order, itemsByOrderId.getOrDefault(order.getId(), List.of())))
                .toList();

        return new PageResult<>(
                content,
                ordersPage.currentPage(),
                ordersPage.pageSize(),
                ordersPage.totalPages(),
                ordersPage.totalElements());
    }

    public SellerOrderResult getSellerOrderById(String sellerId, String orderId) {
        List<OrderItem> sellerItems = orderItemRepository.findByOrderIdAndSellerId(orderId, sellerId);
        if (sellerItems.isEmpty()) {
            throw new ResourceNotFoundException("REQUEST_NOT_FOUND", "Pedido não encontrado para este vendedor.");
        }
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("REQUEST_NOT_FOUND", "Pedido não encontrado."));
        return toSellerOrderResult(order, sellerItems);
    }

    private BuyerOrderResult toBuyerOrderResult(Order order, List<OrderItem> items) {
        List<BuyerOrderItemResult> itemResults = items.stream()
                .map(item -> new BuyerOrderItemResult(
                        item.getProductId(),
                        item.getSellerId(),
                        item.getProductName(),
                        item.getProductDescription(),
                        item.getProductImageUrl(),
                        item.getProductCategory(),
                        item.getUnitPrice(),
                        item.getQuantity(),
                        item.getSubtotal(),
                        item.getSnapshottedAt()))
                .toList();

        return new BuyerOrderResult(
                order.getId(),
                order.getStatus().name(),
                order.getPaymentStatus().name(),
                itemResults,
                order.getTotal(),
                order.getCreatedAt());
    }

    private SellerOrderResult toSellerOrderResult(Order order, List<OrderItem> sellerItems) {
        List<SellerOrderItemResult> itemResults = sellerItems.stream()
                .map(item -> new SellerOrderItemResult(
                        item.getProductId(),
                        item.getProductName(),
                        item.getProductDescription(),
                        item.getProductImageUrl(),
                        item.getProductCategory(),
                        item.getQuantity(),
                        item.getUnitPrice(),
                        item.getSubtotal(),
                        item.getSnapshottedAt()))
                .toList();

        BigDecimal sellerSubtotal = sellerItems.stream()
                .map(OrderItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new SellerOrderResult(
                order.getId(),
                order.getCreatedAt(),
                order.getStatus().name(),
                order.getPaymentStatus().name(),
                itemResults,
                sellerSubtotal);
    }

    private Payment.PaymentMethod resolvePaymentMethod(CheckoutCommand command) {
        if (command == null || command.paymentMethod() == null || command.paymentMethod().isBlank()) {
            return Payment.PaymentMethod.CREDIT_CARD_MOCK;
        }
        try {
            return Payment.PaymentMethod.valueOf(command.paymentMethod().trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("PAYMENT_METHOD_INVALID", "Método de pagamento inválido.");
        }
    }

    private void validatePurchasable(Product product, int quantity) {
        if (product.getStatus() != Product.ProductStatus.ACTIVE) {
            throw new ConflictException("PRODUCT_UNAVAILABLE",
                    "Produto inativo não pode ser comprado: " + product.getName());
        }
        if (product.getPrice() == null || product.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new ConflictException("INVALID_PRODUCT_PRICE",
                    "Produto com preço inválido não pode ser comprado: " + product.getName());
        }
        if (product.getStock() == null || product.getStock() < quantity) {
            int available = product.getStock() == null ? 0 : product.getStock();
            throw new ConflictException(
                    "INSUFFICIENT_STOCK",
                    "Estoque insuficiente para o produto: " + product.getName(),
                    List.of(Map.of(
                            "productId", product.getId(),
                            "requested", quantity,
                            "available", available)));
        }
    }
}
