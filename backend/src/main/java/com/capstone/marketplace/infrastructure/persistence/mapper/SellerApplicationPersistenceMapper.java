package com.capstone.marketplace.infrastructure.persistence.mapper;

import com.capstone.marketplace.domain.model.SellerApplication;
import com.capstone.marketplace.infrastructure.persistence.document.SellerApplicationDocument;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface SellerApplicationPersistenceMapper {

    SellerApplicationDocument toDocument(SellerApplication application);

    SellerApplication toDomain(SellerApplicationDocument document);
}

