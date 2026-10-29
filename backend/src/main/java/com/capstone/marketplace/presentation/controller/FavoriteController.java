package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.usecase.FavoriteUseCase;
import com.capstone.marketplace.presentation.dto.common.PageResponse;
import com.capstone.marketplace.presentation.dto.favorite.FavoriteItemResponse;
import com.capstone.marketplace.presentation.mapper.FavoriteWebMapper;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1/users/me/favorites")
@RequiredArgsConstructor
@Tag(name = "Favoritos", description = "Endpoints de produtos favoritos do usuário autenticado")
public class FavoriteController {

    private final FavoriteUseCase favoriteUseCase;
    private final FavoriteWebMapper mapper;

    @GetMapping
    @Operation(summary = "Listar favoritos do usuário autenticado")
    public ResponseEntity<PageResponse<FavoriteItemResponse>> listFavorites(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageResponse<FavoriteItemResponse> response = mapper.toPageResponse(
                favoriteUseCase.listFavorites(principal.getId(), page, size));
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{productId}")
    @Operation(summary = "Favoritar produto")
    public ResponseEntity<Void> addFavorite(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String productId) {
        favoriteUseCase.addFavorite(principal.getId(), productId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{productId}")
    @Operation(summary = "Remover favorito")
    public ResponseEntity<Void> removeFavorite(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String productId) {
        favoriteUseCase.removeFavorite(principal.getId(), productId);
        return ResponseEntity.noContent().build();
    }
}
