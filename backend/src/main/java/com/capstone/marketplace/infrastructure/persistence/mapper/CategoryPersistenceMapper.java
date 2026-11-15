package com.capstone.marketplace.infrastructure.persistence.mapper;

import com.capstone.marketplace.domain.model.Category;
import com.capstone.marketplace.infrastructure.persistence.document.CategoryDocument;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface CategoryPersistenceMapper {

    CategoryDocument toDocument(Category category);

    Category toDomain(CategoryDocument document);
}

