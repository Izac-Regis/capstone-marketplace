package com.capstone.marketplace.domain.repository;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.product.ProductFilter;
import com.capstone.marketplace.application.dto.product.SortCriteria;
import com.capstone.marketplace.domain.model.Product;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface ProductRepository {

    Optional<Product> findById(String id);

    Optional<Product> findByIdAndStatus(String id, Product.ProductStatus status);

    PageResult<Product> findBySellerId(String sellerId, PageQuery pageQuery);

    PageResult<Product> findByFilter(ProductFilter filter, List<SortCriteria> sort, int page, int size);

    PageResult<Product> findByFilter(ProductFilter filter, Set<String> productIds,
                                     List<SortCriteria> sort, int page, int size);

    Product save(Product product);

    boolean decrementStockIfAvailable(String productId, int quantity, Instant updatedAt);
}
