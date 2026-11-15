package com.capstone.marketplace.infrastructure.persistence.repository;

import com.capstone.marketplace.infrastructure.persistence.document.CategoryDocument;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CategoryMongoRepository extends MongoRepository<CategoryDocument, String> {

    boolean existsBySlug(String slug);
}

