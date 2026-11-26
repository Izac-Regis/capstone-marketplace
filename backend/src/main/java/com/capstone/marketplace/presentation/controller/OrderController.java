package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.usecase.OrderUseCase;
import com.capstone.marketplace.presentation.dto.common.PageResponse;
import com.capstone.marketplace.presentation.dto.order.BuyerOrderResponse;
import com.capstone.marketplace.presentation.dto.order.CheckoutRequest;
import com.capstone.marketplace.presentation.dto.order.CheckoutResponse;
import com.capstone.marketplace.presentation.dto.order.SellerOrderResponse;
import com.capstone.marketplace.presentation.mapper.OrderWebMapper;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1/orders")
@RequiredArgsConstructor
@Tag(name = "Pedidos", description = "Endpoints de checkout e histórico de pedidos")
public class OrderController {

    private final OrderUseCase orderUseCase;
    private final OrderWebMapper mapper;

    @PostMapping("/checkout")
    @Operation(summary = "Finalizar compra simulada", description = "Checkout atômico: valida estoque, gera snapshots, debita estoque e esvazia carrinho")
    public ResponseEntity<CheckoutResponse> checkout(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CheckoutRequest request) {
        CheckoutResponse response = mapper.toResponse(
                orderUseCase.checkout(principal.getId(), mapper.toCommand(request)));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/seller")
    @PreAuthorize("hasRole('SELLER')")
    @Operation(summary = "Listar pedidos com itens do vendedor autenticado")
    public ResponseEntity<PageResponse<SellerOrderResponse>> getSellerOrders(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageResponse<SellerOrderResponse> response = mapper.toSellerPageResponse(
                orderUseCase.getSellerOrders(principal.getId(), page, size));
        return ResponseEntity.ok(response);
    }

    @GetMapping("/seller/{orderId}")
    @PreAuthorize("hasRole('SELLER')")
    @Operation(summary = "Detalhar pedido com apenas os itens do vendedor autenticado")
    public ResponseEntity<SellerOrderResponse> getSellerOrderById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String orderId) {
        SellerOrderResponse response = mapper.toResponse(
                orderUseCase.getSellerOrderById(principal.getId(), orderId));
        return ResponseEntity.ok(response);
    }

    @GetMapping
    @Operation(summary = "Histórico de pedidos do comprador autenticado")
    public ResponseEntity<PageResponse<BuyerOrderResponse>> getBuyerOrders(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageResponse<BuyerOrderResponse> response = mapper.toBuyerPageResponse(
                orderUseCase.getBuyerOrders(principal.getId(), page, size));
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{requestId}")
    @Operation(summary = "Detalhar pedido específico do comprador autenticado")
    public ResponseEntity<BuyerOrderResponse> getBuyerOrderById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String requestId) {
        BuyerOrderResponse response = mapper.toResponse(
                orderUseCase.getBuyerOrderById(principal.getId(), requestId));
        return ResponseEntity.ok(response);
    }
}
