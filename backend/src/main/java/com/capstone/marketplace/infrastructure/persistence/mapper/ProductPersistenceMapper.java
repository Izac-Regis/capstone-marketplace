package com.capstone.marketplace.infrastructure.persistence.mapper;

import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.infrastructure.persistence.document.ProductDocument;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface ProductPersistenceMapper {

    ProductDocument toDocument(Product product);

    Product toDomain(ProductDocument document);
}
