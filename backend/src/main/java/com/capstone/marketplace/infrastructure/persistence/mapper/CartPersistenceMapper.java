package com.capstone.marketplace.infrastructure.persistence.mapper;

import com.capstone.marketplace.domain.model.Cart;
import com.capstone.marketplace.infrastructure.persistence.document.CartDocument;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface CartPersistenceMapper {

    CartDocument toDocument(Cart cart);

    Cart toDomain(CartDocument document);
}
