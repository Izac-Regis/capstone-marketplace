package com.capstone.marketplace.infrastructure.web.controller;

import com.capstone.marketplace.domain.service.OrderService;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.infrastructure.web.dto.common.PageResponse;
import com.capstone.marketplace.infrastructure.web.dto.order.BuyerOrderResponse;
import com.capstone.marketplace.infrastructure.web.dto.order.CheckoutRequest;
import com.capstone.marketplace.infrastructure.web.dto.order.CheckoutResponse;
import com.capstone.marketplace.infrastructure.web.dto.order.SellerOrderResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/v1/orders")
@RequiredArgsConstructor
@Tag(name = "Pedidos", description = "Endpoints de checkout e histórico de pedidos")
public class OrderController {

    private final OrderService orderService;

    @PostMapping("/checkout")
    @Operation(summary = "Finalizar compra simulada", description = "Checkout atômico: valida estoque, gera snapshots, debita estoque e esvazia carrinho")
    public ResponseEntity<CheckoutResponse> checkout(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CheckoutRequest request) {
        CheckoutResponse response = orderService.checkout(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/seller")
    @PreAuthorize("hasRole('SELLER')")
    @Operation(summary = "Listar pedidos com itens do vendedor autenticado")
    public ResponseEntity<PageResponse<SellerOrderResponse>> getSellerOrders(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageResponse<SellerOrderResponse> response = orderService.getSellerOrders(principal.getId(), page, size);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    @Operation(summary = "Histórico de pedidos do comprador autenticado")
    public ResponseEntity<PageResponse<BuyerOrderResponse>> getBuyerOrders(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageResponse<BuyerOrderResponse> response = orderService.getBuyerOrders(principal.getId(), page, size);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{requestId}")
    @Operation(summary = "Detalhar pedido específico do comprador autenticado")
    public ResponseEntity<BuyerOrderResponse> getBuyerOrderById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String requestId) {
        BuyerOrderResponse response = orderService.getBuyerOrderById(principal.getId(), requestId);
        return ResponseEntity.ok(response);
    }
}
