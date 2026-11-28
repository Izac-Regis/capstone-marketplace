package com.capstone.marketplace.domain.repository;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.domain.model.SellerApplication;

import java.util.Optional;

public interface SellerApplicationRepository {

    Optional<SellerApplication> findById(String id);

    boolean existsByUserIdAndStatus(String userId, SellerApplication.Status status);

    Optional<SellerApplication> findFirstByUserIdOrderByCreatedAtDesc(String userId);

    /**
     * Lista as solicitações, opcionalmente filtradas por status ({@code null} = todas).
     */
    PageResult<SellerApplication> findByStatus(SellerApplication.Status status, PageQuery pageQuery);

    SellerApplication save(SellerApplication application);
}

