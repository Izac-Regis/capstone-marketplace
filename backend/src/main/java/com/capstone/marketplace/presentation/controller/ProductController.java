package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.usecase.ProductUseCase;
import com.capstone.marketplace.presentation.dto.common.PageResponse;
import com.capstone.marketplace.presentation.dto.product.ProductCreateRequest;
import com.capstone.marketplace.presentation.dto.product.ProductCreateResponse;
import com.capstone.marketplace.presentation.dto.product.ProductDetailResponse;
import com.capstone.marketplace.presentation.dto.product.ProductPatchRequest;
import com.capstone.marketplace.presentation.dto.product.ProductUpdateRequest;
import com.capstone.marketplace.presentation.mapper.ProductWebMapper;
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
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1/products")
@RequiredArgsConstructor
@Tag(name = "Produtos", description = "Endpoints de catálogo e gestão de produtos")
public class ProductController {

    private final ProductUseCase productUseCase;
    private final ProductWebMapper mapper;

    @GetMapping
    @Operation(summary = "Listar e buscar produtos ativos", description = "Busca produtos ativos com estoque > 0")
    public ResponseEntity<PageResponse<ProductDetailResponse>> listProducts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String sellerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String sort) {
        PageResponse<ProductDetailResponse> response = mapper.toPageResponse(
                productUseCase.listProducts(mapper.toQuery(search, sellerId, page, size, sort)));
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{productId}")
    @Operation(summary = "Detalhes de um produto")
    public ResponseEntity<ProductDetailResponse> getProductById(@PathVariable String productId) {
        ProductDetailResponse response = mapper.toResponse(productUseCase.getProductById(productId));
        return ResponseEntity.ok(response);
    }

    @PostMapping
    @PreAuthorize("hasRole('SELLER')")
    @Operation(summary = "Cadastrar produto", description = "Requer papel de vendedor (SELLER)")
    public ResponseEntity<ProductCreateResponse> createProduct(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ProductCreateRequest request) {
        ProductCreateResponse response = mapper.toResponse(
                productUseCase.createProduct(principal.getId(), mapper.toCommand(request)));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{productId}")
    @PreAuthorize("hasRole('SELLER')")
    @Operation(summary = "Substituir dados comerciais de produto")
    public ResponseEntity<ProductCreateResponse> updateProduct(
            @PathVariable String productId,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ProductUpdateRequest request) {
        ProductCreateResponse response = mapper.toResponse(
                productUseCase.updateProduct(productId, principal.getId(), mapper.toCommand(request)));
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{productId}")
    @PreAuthorize("hasRole('SELLER')")
    @Operation(summary = "Atualizar parcialmente produto ou inativar")
    public ResponseEntity<ProductCreateResponse> patchProduct(
            @PathVariable String productId,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ProductPatchRequest request) {
        ProductCreateResponse response = mapper.toResponse(
                productUseCase.patchProduct(productId, principal.getId(), mapper.toCommand(request)));
        return ResponseEntity.ok(response);
    }
}
