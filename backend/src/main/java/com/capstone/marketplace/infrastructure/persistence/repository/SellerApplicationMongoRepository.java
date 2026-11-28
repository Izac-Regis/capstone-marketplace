package com.capstone.marketplace.infrastructure.persistence.repository;

import com.capstone.marketplace.domain.model.SellerApplication;
import com.capstone.marketplace.infrastructure.persistence.document.SellerApplicationDocument;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SellerApplicationMongoRepository extends MongoRepository<SellerApplicationDocument, String> {

    boolean existsByUserIdAndStatus(String userId, SellerApplication.Status status);

    Optional<SellerApplicationDocument> findFirstByUserIdOrderByCreatedAtDesc(String userId);

    Page<SellerApplicationDocument> findByStatus(SellerApplication.Status status, Pageable pageable);
}

