package com.capstone.marketplace.domain.service;

import com.capstone.marketplace.infrastructure.web.dto.common.PageResponse;
import com.capstone.marketplace.infrastructure.web.dto.favorite.FavoriteItemResponse;
import org.springframework.stereotype.Service;

/**
 * Serviço de Favoritos – Esqueleto inicial para desenvolvimento das regras de negócio.
 */
@Service
public class FavoriteService {

    public PageResponse<FavoriteItemResponse> listFavorites(String userId, int page, int size) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }

    public void addFavorite(String userId, String productId) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }

    public void removeFavorite(String userId, String productId) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }
}
