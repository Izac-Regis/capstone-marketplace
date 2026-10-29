package com.capstone.marketplace.domain.repository;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.domain.model.Product;

import java.util.Optional;

public interface ProductRepository {

    Optional<Product> findById(String id);

    Optional<Product> findByIdAndStatus(String id, Product.ProductStatus status);

    PageResult<Product> findBySellerId(String sellerId, PageQuery pageQuery);

    PageResult<Product> searchActive(String search, String sellerId, PageQuery pageQuery);

    Product save(Product product);
}
