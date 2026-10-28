package com.capstone.marketplace.infrastructure.web.controller;

import com.capstone.marketplace.domain.service.ReviewService;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.infrastructure.web.dto.common.PageResponse;
import com.capstone.marketplace.infrastructure.web.dto.review.ReviewCreateRequest;
import com.capstone.marketplace.infrastructure.web.dto.review.ReviewResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/v1")
@RequiredArgsConstructor
@Tag(name = "Avaliações", description = "Endpoints de avaliações de produtos e votos de relevância")
public class ReviewController {

    private final ReviewService reviewService;

    @GetMapping("/products/{productId}/reviews")
    @Operation(summary = "Listar avaliações de um produto", description = "Endpoint público paginado")
    public ResponseEntity<PageResponse<ReviewResponse>> listReviews(
            @PathVariable String productId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageResponse<ReviewResponse> response = reviewService.listReviews(productId, page, size);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/products/{productId}/reviews")
    @Operation(summary = "Publicar avaliação", description = "Requer que o comprador tenha pedido confirmado para o produto")
    public ResponseEntity<ReviewResponse> createReview(
            @PathVariable String productId,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ReviewCreateRequest request) {
        ReviewResponse response = reviewService.createReview(productId, principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/reviews/{reviewId}/relevance")
    @Operation(summary = "Marcar avaliação como relevante", description = "Idempotente: incrementa contador de relevância apenas na primeira chamada por usuário")
    public ResponseEntity<Void> addRelevance(
            @PathVariable String reviewId,
            @AuthenticationPrincipal UserPrincipal principal) {
        reviewService.addRelevance(reviewId, principal.getId());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/reviews/{reviewId}/relevance")
    @Operation(summary = "Remover relevância de avaliação", description = "Remove o voto de relevância e decrementa o contador")
    public ResponseEntity<Void> removeRelevance(
            @PathVariable String reviewId,
            @AuthenticationPrincipal UserPrincipal principal) {
        reviewService.removeRelevance(reviewId, principal.getId());
        return ResponseEntity.noContent().build();
    }
}
