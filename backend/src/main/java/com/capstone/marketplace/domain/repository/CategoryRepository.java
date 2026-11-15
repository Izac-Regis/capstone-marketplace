package com.capstone.marketplace.domain.repository;

import com.capstone.marketplace.domain.model.Category;

import java.util.List;

public interface CategoryRepository {

    List<Category> findAll();

    boolean existsBySlug(String slug);

    Category save(Category category);
}

