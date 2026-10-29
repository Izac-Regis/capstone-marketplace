package com.capstone.marketplace.infrastructure.persistence.repository;

import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.infrastructure.persistence.document.ProductDocument;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProductMongoRepository extends MongoRepository<ProductDocument, String> {

    Optional<ProductDocument> findByIdAndStatus(String id, Product.ProductStatus status);

    Page<ProductDocument> findBySellerId(String sellerId, Pageable pageable);

    @Query("{ 'status': 'ACTIVE', 'stock': { $gt: 0 }, 'name': { $regex: ?0, $options: 'i' } }")
    Page<ProductDocument> findActiveProductsWithSearch(String searchRegex, Pageable pageable);

    @Query("{ 'status': 'ACTIVE', 'stock': { $gt: 0 }, 'sellerId': ?0, 'name': { $regex: ?1, $options: 'i' } }")
    Page<ProductDocument> findActiveProductsBySellerAndSearch(String sellerId, String searchRegex, Pageable pageable);

    @Query("{ 'status': 'ACTIVE', 'stock': { $gt: 0 }, 'sellerId': ?0 }")
    Page<ProductDocument> findActiveProductsBySeller(String sellerId, Pageable pageable);

    @Query("{ 'status': 'ACTIVE', 'stock': { $gt: 0 } }")
    Page<ProductDocument> findActiveProducts(Pageable pageable);
}
