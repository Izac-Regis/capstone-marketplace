package com.capstone.marketplace.infrastructure.web.controller;

import com.capstone.marketplace.domain.service.FavoriteService;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.infrastructure.web.dto.common.PageResponse;
import com.capstone.marketplace.infrastructure.web.dto.favorite.FavoriteItemResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/v1/users/me/favorites")
@RequiredArgsConstructor
@Tag(name = "Favoritos", description = "Endpoints de produtos favoritos do usuário autenticado")
public class FavoriteController {

    private final FavoriteService favoriteService;

    @GetMapping
    @Operation(summary = "Listar favoritos do usuário autenticado")
    public ResponseEntity<PageResponse<FavoriteItemResponse>> listFavorites(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageResponse<FavoriteItemResponse> response = favoriteService.listFavorites(principal.getId(), page, size);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{productId}")
    @Operation(summary = "Favoritar produto")
    public ResponseEntity<Void> addFavorite(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String productId) {
        favoriteService.addFavorite(principal.getId(), productId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{productId}")
    @Operation(summary = "Remover favorito")
    public ResponseEntity<Void> removeFavorite(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String productId) {
        favoriteService.removeFavorite(principal.getId(), productId);
        return ResponseEntity.noContent().build();
    }
}
