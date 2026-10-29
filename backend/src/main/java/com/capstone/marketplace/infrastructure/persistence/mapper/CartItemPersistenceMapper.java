package com.capstone.marketplace.infrastructure.persistence.mapper;

import com.capstone.marketplace.domain.model.CartItem;
import com.capstone.marketplace.infrastructure.persistence.document.CartItemDocument;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface CartItemPersistenceMapper {

    CartItemDocument toDocument(CartItem cartItem);

    CartItem toDomain(CartItemDocument document);
}
