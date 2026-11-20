package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.favorite.FavoriteItemResult;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.model.Favorite;
import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.domain.repository.FavoriteRepository;
import com.capstone.marketplace.domain.repository.ProductRepository;

import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Objects;

public class FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final ProductRepository productRepository;
    private final Clock clock;

    public FavoriteService(FavoriteRepository favoriteRepository, ProductRepository productRepository) {
        this(favoriteRepository, productRepository, Clock.systemUTC());
    }

    public FavoriteService(FavoriteRepository favoriteRepository, ProductRepository productRepository, Clock clock) {
        this.favoriteRepository = favoriteRepository;
        this.productRepository = productRepository;
        this.clock = clock;
    }

    public PageResult<FavoriteItemResult> listFavorites(String userId, int page, int size) {
        PageQuery query = new PageQuery(page, size, null);
        PageResult<Favorite> favorites = favoriteRepository.findByUserId(userId, query);

        List<FavoriteItemResult> items = favorites.content().stream()
                .map(favorite -> productRepository.findById(favorite.getProductId())
                        .map(product -> new FavoriteItemResult(
                                product.getId(),
                                product.getName(),
                                product.getPrice(),
                                product.getStatus() == Product.ProductStatus.ACTIVE))
                        .orElse(null))
                .filter(Objects::nonNull)
                .toList();

        return new PageResult<>(
                items,
                favorites.currentPage(),
                favorites.pageSize(),
                favorites.totalPages(),
                favorites.totalElements());
    }

    public void addFavorite(String userId, String productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("PRODUCT_NOT_FOUND", "Produto não encontrado."));

        if (favoriteRepository.existsByUserIdAndProductId(userId, productId)) {
            return;
        }

        Favorite favorite = Favorite.builder()
                .userId(userId)
                .productId(product.getId())
                .createdAt(Instant.now(clock))
                .build();
        favoriteRepository.save(favorite);
    }

    public void removeFavorite(String userId, String productId) {
        favoriteRepository.deleteByUserIdAndProductId(userId, productId);
    }
}
