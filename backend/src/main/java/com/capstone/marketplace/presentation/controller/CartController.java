package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.usecase.CartUseCase;
import com.capstone.marketplace.presentation.dto.cart.CartItemQuantityRequest;
import com.capstone.marketplace.presentation.dto.cart.CartItemRequest;
import com.capstone.marketplace.presentation.dto.cart.CartResponse;
import com.capstone.marketplace.presentation.mapper.CartWebMapper;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1/cart")
@RequiredArgsConstructor
@Tag(name = "Carrinho", description = "Endpoints de gerenciamento do carrinho de compras")
public class CartController {

    private final CartUseCase cartUseCase;
    private final CartWebMapper mapper;

    @GetMapping
    @Operation(summary = "Consultar carrinho ativo")
    public ResponseEntity<CartResponse> getCart(@AuthenticationPrincipal UserPrincipal principal) {
        CartResponse response = mapper.toResponse(cartUseCase.getCart(principal.getId()));
        return ResponseEntity.ok(response);
    }

    @PostMapping("/items")
    @Operation(summary = "Adicionar item ou incrementar quantidade no carrinho")
    public ResponseEntity<CartResponse> addItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CartItemRequest request) {
        CartResponse response = mapper.toResponse(cartUseCase.addItem(principal.getId(), mapper.toCommand(request)));
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/items/{productId}")
    @Operation(summary = "Definir quantidade de um item no carrinho")
    public ResponseEntity<CartResponse> updateItemQuantity(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String productId,
            @Valid @RequestBody CartItemQuantityRequest request) {
        CartResponse response = mapper.toResponse(
                cartUseCase.updateItemQuantity(principal.getId(), productId, mapper.toCommand(request)));
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/items/{productId}")
    @Operation(summary = "Remover item do carrinho")
    public ResponseEntity<Void> removeItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String productId) {
        cartUseCase.removeItem(principal.getId(), productId);
        return ResponseEntity.noContent().build();
    }
}
