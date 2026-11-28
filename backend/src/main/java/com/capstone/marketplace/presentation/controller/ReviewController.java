package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.usecase.ReviewUseCase;
import com.capstone.marketplace.presentation.dto.common.PageResponse;
import com.capstone.marketplace.presentation.dto.review.ReviewCreateRequest;
import com.capstone.marketplace.presentation.dto.review.ReviewResponse;
import com.capstone.marketplace.presentation.mapper.ReviewWebMapper;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1")
@RequiredArgsConstructor
@Tag(name = "Avaliações", description = "Endpoints de avaliações de produtos e votos de relevância")
public class ReviewController {

    private final ReviewUseCase reviewUseCase;
    private final ReviewWebMapper mapper;

    @GetMapping("/products/{productId}/reviews")
    @Operation(summary = "Listar avaliações de um produto", description = "Endpoint público paginado")
    public ResponseEntity<PageResponse<ReviewResponse>> listReviews(
            @PathVariable String productId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt,desc") String sort,
            @AuthenticationPrincipal UserPrincipal principal) {
        String userId = principal == null ? null : principal.getId();
        PageResponse<ReviewResponse> response = mapper.toPageResponse(
                reviewUseCase.listReviews(productId, page, size, sort, userId));
        return ResponseEntity.ok(response);
    }

    @PostMapping("/products/{productId}/reviews")
    @Operation(summary = "Publicar avaliação", description = "Requer que o comprador tenha pedido confirmado para o produto")
    public ResponseEntity<ReviewResponse> createReview(
            @PathVariable String productId,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ReviewCreateRequest request) {
        ReviewResponse response = mapper.toResponse(
                reviewUseCase.createReview(productId, principal.getId(), mapper.toCommand(request)));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/reviews/{reviewId}/relevance")
    @Operation(
            summary = "Marcar avaliação como relevante",
            description = "Idempotente: incrementa contador de relevância apenas na primeira chamada por usuário"
    )
    public ResponseEntity<Void> addRelevance(
            @PathVariable String reviewId,
            @AuthenticationPrincipal UserPrincipal principal) {
        reviewUseCase.addRelevance(reviewId, principal.getId());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/reviews/{reviewId}/relevance")
    @Operation(summary = "Remover relevância de avaliação", description = "Remove o voto de relevância e decrementa o contador")
    public ResponseEntity<Void> removeRelevance(
            @PathVariable String reviewId,
            @AuthenticationPrincipal UserPrincipal principal) {
        reviewUseCase.removeRelevance(reviewId, principal.getId());
        return ResponseEntity.noContent().build();
    }
}
