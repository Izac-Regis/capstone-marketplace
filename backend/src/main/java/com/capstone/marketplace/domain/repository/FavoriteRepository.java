package com.capstone.marketplace.domain.repository;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.domain.model.Favorite;

import java.util.Optional;

public interface FavoriteRepository {

    PageResult<Favorite> findByUserId(String userId, PageQuery pageQuery);

    Optional<Favorite> findByUserIdAndProductId(String userId, String productId);

    boolean existsByUserIdAndProductId(String userId, String productId);

    Favorite save(Favorite favorite);

    void deleteByUserIdAndProductId(String userId, String productId);
}
