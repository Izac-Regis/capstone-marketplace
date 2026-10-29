package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.favorite.FavoriteItemResult;

public class FavoriteService {

    public PageResult<FavoriteItemResult> listFavorites(String userId, int page, int size) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public void addFavorite(String userId, String productId) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public void removeFavorite(String userId, String productId) {
        throw new UnsupportedOperationException("A ser implementado");
    }
}
