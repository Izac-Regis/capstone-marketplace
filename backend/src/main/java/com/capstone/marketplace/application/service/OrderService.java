package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.order.BuyerOrderResult;
import com.capstone.marketplace.application.dto.order.CheckoutCommand;
import com.capstone.marketplace.application.dto.order.CheckoutItemResult;
import com.capstone.marketplace.application.dto.order.CheckoutResult;
import com.capstone.marketplace.application.dto.order.SellerOrderResult;
import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.ConflictException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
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
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

public class OrderService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final Clock clock;

    public OrderService(CartRepository cartRepository, CartItemRepository cartItemRepository,
                        ProductRepository productRepository, OrderRepository orderRepository,
                        OrderItemRepository orderItemRepository) {
        this(cartRepository, cartItemRepository, productRepository, orderRepository, orderItemRepository, Clock.systemUTC());
    }

    public OrderService(CartRepository cartRepository, CartItemRepository cartItemRepository,
                        ProductRepository productRepository, OrderRepository orderRepository,
                        OrderItemRepository orderItemRepository, Clock clock) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.clock = clock;
    }

    @Transactional
    public CheckoutResult checkout(String buyerId, CheckoutCommand command) {
        Cart cart = cartRepository.findByUserIdAndStatus(buyerId, Cart.CartStatus.ACTIVE)
                .orElseThrow(() -> new BadRequestException("EMPTY_CART", "O carrinho está vazio."));
        List<CartItem> cartItems = cartItemRepository.findByCartId(cart.getId());
        if (cartItems.isEmpty()) {
            throw new BadRequestException("EMPTY_CART", "O carrinho está vazio.");
        }

        Instant now = Instant.now(clock);
        List<OrderItem> orderItems = new ArrayList<>();
        List<CheckoutItemResult> itemResults = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        for (CartItem cartItem : cartItems) {
            Product product = productRepository.findById(cartItem.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("PRODUCT_NOT_FOUND", "Produto não encontrado."));
            validatePurchasable(product, cartItem.getQuantity());

            BigDecimal unitPrice = product.getPrice();
            BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(cartItem.getQuantity()));
            total = total.add(subtotal);

            // Snapshot do produto no momento da compra (preserva histórico do pedido)
            orderItems.add(OrderItem.builder()
                    .productId(product.getId())
                    .sellerId(product.getSellerId())
                    .productName(product.getName())
                    .unitPrice(unitPrice)
                    .quantity(cartItem.getQuantity())
                    .subtotal(subtotal)
                    .build());
            itemResults.add(new CheckoutItemResult(
                    product.getId(), buyerId, product.getName(), unitPrice, cartItem.getQuantity(), subtotal));

            product.setStock(product.getStock() - cartItem.getQuantity());
            product.setUpdatedAt(now);
            productRepository.save(product);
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

        cart.setStatus(Cart.CartStatus.CHECKED_OUT);
        cart.setUpdatedAt(now);
        cartRepository.save(cart);
        cartItemRepository.deleteByCartId(cart.getId());

        String paymentMethod = command != null && command.paymentMethod() != null
                ? command.paymentMethod() : "CREDIT_CARD_MOCK";
        return new CheckoutResult(
                savedOrder.getId(),
                buyerId,
                savedOrder.getStatus().name(),
                savedOrder.getPaymentStatus().name(),
                paymentMethod,
                itemResults,
                total,
                savedOrder.getCreatedAt());
    }

    public PageResult<BuyerOrderResult> getBuyerOrders(String buyerId, int page, int size) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public BuyerOrderResult getBuyerOrderById(String buyerId, String orderId) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public PageResult<SellerOrderResult> getSellerOrders(String sellerId, int page, int size) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    private void validatePurchasable(Product product, int quantity) {
        if (product.getStatus() != Product.ProductStatus.ACTIVE) {
            throw new ConflictException("PRODUCT_UNAVAILABLE",
                    "Produto inativo não pode ser comprado: " + product.getName());
        }
        if (product.getStock() == null || product.getStock() < quantity) {
            throw new ConflictException("INSUFFICIENT_STOCK",
                    "Estoque insuficiente para o produto: " + product.getName());
        }
    }
}
