package com.capstone.marketplace.infrastructure.persistence.repository;

import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.infrastructure.persistence.document.ProductDocument;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProductMongoRepository extends MongoRepository<ProductDocument, String> {

    Optional<ProductDocument> findByIdAndStatus(String id, Product.ProductStatus status);

    Page<ProductDocument> findBySellerId(String sellerId, Pageable pageable);
}
