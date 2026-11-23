package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.dto.product.ImageUploadCommand;
import com.capstone.marketplace.application.usecase.ProductUseCase;
import com.capstone.marketplace.presentation.dto.product.ProductCreateRequest;
import com.capstone.marketplace.presentation.dto.product.ProductCreateResponse;
import com.capstone.marketplace.presentation.dto.product.ProductDetailResponse;
import com.capstone.marketplace.presentation.dto.product.ProductImagesResponse;
import com.capstone.marketplace.presentation.dto.product.ProductListResponse;
import com.capstone.marketplace.presentation.dto.product.ProductPatchRequest;
import com.capstone.marketplace.presentation.dto.product.ProductUpdateRequest;
import com.capstone.marketplace.presentation.mapper.ProductWebMapper;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/v1/products")
@RequiredArgsConstructor
@Tag(name = "Produtos", description = "Endpoints de catálogo e gestão de produtos")
public class ProductController {

    private static final String JSONAPI = "application/vnd.api+json";

    private final ProductUseCase productUseCase;
    private final ProductWebMapper mapper;

    @GetMapping
    @Operation(summary = "Listar e buscar produtos ativos")
    public ResponseEntity<ProductListResponse> listProducts(@RequestParam Map<String, String> params) {
        ProductListResponse response = mapper.toListResponse(
                productUseCase.listProducts(mapper.toQuery(params)), params);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(JSONAPI))
                .body(response);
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

    @PostMapping(value = "/{productId}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('SELLER')")
    @Operation(summary = "Enviar imagens para um produto", description = "Aceita JPEG, PNG ou WebP (máx. 5 MB por arquivo)")
    public ResponseEntity<ProductImagesResponse> uploadProductImages(
            @PathVariable String productId,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam("files") List<MultipartFile> files) {
        List<ImageUploadCommand> commands = new ArrayList<>(files.size());
        for (MultipartFile file : files) {
            try {
                commands.add(new ImageUploadCommand(
                        file.getOriginalFilename(),
                        file.getContentType(),
                        file.getSize(),
                        file.getInputStream()));
            } catch (IOException ex) {
                throw new UncheckedIOException("Erro ao ler arquivo enviado.", ex);
            }
        }
        ProductImagesResponse response = mapper.toResponse(
                productUseCase.uploadProductImages(productId, principal.getId(), commands));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @DeleteMapping("/{productId}/images")
    @PreAuthorize("hasRole('SELLER')")
    @Operation(summary = "Remover uma imagem de um produto")
    public ResponseEntity<ProductImagesResponse> deleteProductImage(
            @PathVariable String productId,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam("url") String imageUrl) {
        ProductImagesResponse response = mapper.toResponse(
                productUseCase.deleteProductImage(productId, principal.getId(), imageUrl));
        return ResponseEntity.ok(response);
    }
}
