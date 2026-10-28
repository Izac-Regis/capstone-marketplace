package com.capstone.marketplace.infrastructure.repository;

import com.capstone.marketplace.domain.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProductRepository extends MongoRepository<Product, String> {

    Optional<Product> findByIdAndStatus(String id, Product.ProductStatus status);

    Page<Product> findBySellerId(String sellerId, Pageable pageable);

    @Query("{ 'status': 'ACTIVE', 'stock': { $gt: 0 }, 'name': { $regex: ?0, $options: 'i' } }")
    Page<Product> findActiveProductsWithSearch(String searchRegex, Pageable pageable);

    @Query("{ 'status': 'ACTIVE', 'stock': { $gt: 0 }, 'sellerId': ?0, 'name': { $regex: ?1, $options: 'i' } }")
    Page<Product> findActiveProductsBySellerAndSearch(String sellerId, String searchRegex, Pageable pageable);

    @Query("{ 'status': 'ACTIVE', 'stock': { $gt: 0 }, 'sellerId': ?0 }")
    Page<Product> findActiveProductsBySeller(String sellerId, Pageable pageable);

    @Query("{ 'status': 'ACTIVE', 'stock': { $gt: 0 } }")
    Page<Product> findActiveProducts(Pageable pageable);
}
