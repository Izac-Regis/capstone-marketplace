package com.capstone.marketplace.infrastructure.web.controller;

import com.capstone.marketplace.domain.service.CartService;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.infrastructure.web.dto.cart.CartItemQuantityRequest;
import com.capstone.marketplace.infrastructure.web.dto.cart.CartItemRequest;
import com.capstone.marketplace.infrastructure.web.dto.cart.CartResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/v1/cart")
@RequiredArgsConstructor
@Tag(name = "Carrinho", description = "Endpoints de gerenciamento do carrinho de compras")
public class CartController {

    private final CartService cartService;

    @GetMapping
    @Operation(summary = "Consultar carrinho ativo")
    public ResponseEntity<CartResponse> getCart(@AuthenticationPrincipal UserPrincipal principal) {
        CartResponse response = cartService.getCart(principal.getId());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/items")
    @Operation(summary = "Adicionar item ou incrementar quantidade no carrinho")
    public ResponseEntity<CartResponse> addItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CartItemRequest request) {
        CartResponse response = cartService.addItem(principal.getId(), request);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/items/{productId}")
    @Operation(summary = "Definir quantidade de um item no carrinho")
    public ResponseEntity<CartResponse> updateItemQuantity(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String productId,
            @Valid @RequestBody CartItemQuantityRequest request) {
        CartResponse response = cartService.updateItemQuantity(principal.getId(), productId, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/items/{productId}")
    @Operation(summary = "Remover item do carrinho")
    public ResponseEntity<Void> removeItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String productId) {
        cartService.removeItem(principal.getId(), productId);
        return ResponseEntity.noContent().build();
    }
}
