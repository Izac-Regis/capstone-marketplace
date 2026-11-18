package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.cart.AddCartItemCommand;
import com.capstone.marketplace.application.dto.cart.CartItemResult;
import com.capstone.marketplace.application.dto.cart.CartResult;
import com.capstone.marketplace.application.dto.cart.UpdateCartItemQuantityCommand;
import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.ConflictException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.model.Cart;
import com.capstone.marketplace.domain.model.CartItem;
import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.domain.repository.CartItemRepository;
import com.capstone.marketplace.domain.repository.CartRepository;
import com.capstone.marketplace.domain.repository.ProductRepository;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final Clock clock;

    public CartService(CartRepository cartRepository, CartItemRepository cartItemRepository,
                       ProductRepository productRepository) {
        this(cartRepository, cartItemRepository, productRepository, Clock.systemUTC());
    }

    public CartService(CartRepository cartRepository, CartItemRepository cartItemRepository,
                       ProductRepository productRepository, Clock clock) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.clock = clock;
    }

    public CartResult getCart(String userId) {
        Cart cart = getOrCreateActiveCart(userId);
        return toResult(cart);
    }

    public CartResult addItem(String userId, AddCartItemCommand command) {
        if (command == null || command.productId() == null || command.productId().isBlank()) {
            throw new BadRequestException("INVALID_PRODUCT", "O ID do produto é obrigatório.");
        }
        int quantity = requirePositiveQuantity(command.quantity());
        Cart cart = getOrCreateActiveCart(userId);
        Product product = loadPurchasableProduct(command.productId(), quantity);

        CartItem item = cartItemRepository.findByCartIdAndProductId(cart.getId(), product.getId())
                .orElse(null);
        int newQuantity = (item == null ? 0 : item.getQuantity()) + quantity;
        if (newQuantity > product.getStock()) {
            throw new ConflictException("PRODUCT_UNAVAILABLE",
                    "Produto indisponível para a quantidade solicitada.");
        }

        if (item == null) {
            item = CartItem.builder()
                    .cartId(cart.getId())
                    .productId(product.getId())
                    .quantity(newQuantity)
                    .build();
        } else {
            item.setQuantity(newQuantity);
        }
        cartItemRepository.save(item);
        touch(cart);
        return toResult(cart);
    }

    public CartResult updateItemQuantity(String userId, String productId, UpdateCartItemQuantityCommand command) {
        if (command == null) {
            throw new BadRequestException("INVALID_QUANTITY", "A quantidade é obrigatória.");
        }
        int quantity = requirePositiveQuantity(command.quantity());
        Cart cart = getOrCreateActiveCart(userId);
        CartItem item = cartItemRepository.findByCartIdAndProductId(cart.getId(), productId)
                .orElseThrow(() -> new ResourceNotFoundException("ITEM_NOT_FOUND", "Item não encontrado no carrinho."));

        Product product = loadPurchasableProduct(productId, quantity);
        item.setQuantity(quantity);
        cartItemRepository.save(item);
        touch(cart);
        return toResult(cart);
    }

    public void removeItem(String userId, String productId) {
        cartRepository.findByUserIdAndStatus(userId, Cart.CartStatus.ACTIVE)
                .ifPresent(cart -> cartItemRepository.deleteByCartIdAndProductId(cart.getId(), productId));
    }

    private Product loadPurchasableProduct(String productId, int requiredQuantity) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("PRODUCT_NOT_FOUND", "Produto não encontrado."));
        if (product.getStatus() != Product.ProductStatus.ACTIVE) {
            throw new ConflictException("PRODUCT_UNAVAILABLE", "Produto inativo não pode ser comprado.");
        }
        if (product.getStock() == null || product.getStock() <= 0 || product.getStock() < requiredQuantity) {
            throw new ConflictException("PRODUCT_UNAVAILABLE", "Produto indisponível para a quantidade solicitada.");
        }
        return product;
    }

    private int requirePositiveQuantity(Integer quantity) {
        if (quantity == null || quantity < 1) {
            throw new BadRequestException("INVALID_QUANTITY", "A quantidade deve ser de no mínimo 1.");
        }
        return quantity;
    }

    private Cart getOrCreateActiveCart(String userId) {
        return cartRepository.findByUserIdAndStatus(userId, Cart.CartStatus.ACTIVE)
                .orElseGet(() -> {
                    Instant now = Instant.now(clock);
                    Cart cart = Cart.builder()
                            .userId(userId)
                            .status(Cart.CartStatus.ACTIVE)
                            .createdAt(now)
                            .updatedAt(now)
                            .build();
                    return cartRepository.save(cart);
                });
    }

    private void touch(Cart cart) {
        cart.setUpdatedAt(Instant.now(clock));
        cartRepository.save(cart);
    }

    private CartResult toResult(Cart cart) {
        List<CartItem> items = cartItemRepository.findByCartId(cart.getId());
        List<CartItemResult> itemResults = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        for (CartItem item : items) {
            Product product = productRepository.findById(item.getProductId()).orElse(null);
            if (product == null) {
                continue;
            }
            BigDecimal unitPrice = product.getPrice() != null ? product.getPrice() : BigDecimal.ZERO;
            BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(item.getQuantity()));
            total = total.add(subtotal);
            itemResults.add(new CartItemResult(
                    product.getId(),
                    product.getName(),
                    product.getSellerId(),
                    unitPrice,
                    item.getQuantity(),
                    subtotal));
        }

        return new CartResult(cart.getId(), cart.getUserId(), itemResults, total);
    }
}
