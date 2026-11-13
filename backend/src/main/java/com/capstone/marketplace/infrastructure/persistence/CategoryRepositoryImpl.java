package com.capstone.marketplace.infrastructure.persistence;

import com.capstone.marketplace.domain.model.Category;
import com.capstone.marketplace.domain.repository.CategoryRepository;
import com.capstone.marketplace.infrastructure.persistence.mapper.CategoryPersistenceMapper;
import com.capstone.marketplace.infrastructure.persistence.repository.CategoryMongoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
@RequiredArgsConstructor
public class CategoryRepositoryImpl implements CategoryRepository {

    private final CategoryMongoRepository repository;
    private final CategoryPersistenceMapper mapper;

    @Override
    public List<Category> findAll() {
        return repository.findAll().stream().map(mapper::toDomain).toList();
    }

    @Override
    public boolean existsBySlug(String slug) {
        return repository.existsBySlug(slug);
    }

    @Override
    public Category save(Category category) {
        return mapper.toDomain(repository.save(mapper.toDocument(category)));
    }
}

