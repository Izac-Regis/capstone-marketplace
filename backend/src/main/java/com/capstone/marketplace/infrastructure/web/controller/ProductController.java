package com.capstone.marketplace.infrastructure.web.controller;

import com.capstone.marketplace.domain.service.ProductService;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.infrastructure.web.dto.common.PageResponse;
import com.capstone.marketplace.infrastructure.web.dto.product.*;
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
@RequestMapping("/v1/products")
@RequiredArgsConstructor
@Tag(name = "Produtos", description = "Endpoints de catálogo e gestão de produtos")
public class ProductController {

    private final ProductService productService;

    @GetMapping
    @Operation(summary = "Listar e buscar produtos ativos", description = "Busca produtos ativos com estoque > 0")
    public ResponseEntity<PageResponse<ProductDetailResponse>> listProducts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String sellerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String sort) {
        PageResponse<ProductDetailResponse> response = productService.listProducts(search, sellerId, page, size, sort);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{productId}")
    @Operation(summary = "Detalhes de um produto")
    public ResponseEntity<ProductDetailResponse> getProductById(@PathVariable String productId) {
        ProductDetailResponse response = productService.getProductById(productId);
        return ResponseEntity.ok(response);
    }

    @PostMapping
    @PreAuthorize("hasRole('SELLER')")
    @Operation(summary = "Cadastrar produto", description = "Requer papel de vendedor (SELLER)")
    public ResponseEntity<ProductCreateResponse> createProduct(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ProductCreateRequest request) {
        ProductCreateResponse response = productService.createProduct(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{productId}")
    @PreAuthorize("hasRole('SELLER')")
    @Operation(summary = "Substituir dados comerciais de produto")
    public ResponseEntity<ProductCreateResponse> updateProduct(
            @PathVariable String productId,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ProductUpdateRequest request) {
        ProductCreateResponse response = productService.updateProduct(productId, principal.getId(), request);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{productId}")
    @PreAuthorize("hasRole('SELLER')")
    @Operation(summary = "Atualizar parcialmente produto ou inativar")
    public ResponseEntity<ProductCreateResponse> patchProduct(
            @PathVariable String productId,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ProductPatchRequest request) {
        ProductCreateResponse response = productService.patchProduct(productId, principal.getId(), request);
        return ResponseEntity.ok(response);
    }
}
