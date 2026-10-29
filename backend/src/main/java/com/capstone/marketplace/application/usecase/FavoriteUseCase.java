package com.capstone.marketplace.application.usecase;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.favorite.FavoriteItemResult;
import com.capstone.marketplace.application.service.FavoriteService;

public class FavoriteUseCase {

    private final FavoriteService favoriteService;

    public FavoriteUseCase(FavoriteService favoriteService) {
        this.favoriteService = favoriteService;
    }

    public PageResult<FavoriteItemResult> listFavorites(String userId, int page, int size) {
        return favoriteService.listFavorites(userId, page, size);
    }

    public void addFavorite(String userId, String productId) {
        favoriteService.addFavorite(userId, productId);
    }

    public void removeFavorite(String userId, String productId) {
        favoriteService.removeFavorite(userId, productId);
    }
}
