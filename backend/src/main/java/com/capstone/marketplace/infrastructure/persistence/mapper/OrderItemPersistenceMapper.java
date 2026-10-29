package com.capstone.marketplace.infrastructure.persistence.mapper;

import com.capstone.marketplace.domain.model.OrderItem;
import com.capstone.marketplace.infrastructure.persistence.document.OrderItemDocument;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface OrderItemPersistenceMapper {

    OrderItemDocument toDocument(OrderItem orderItem);

    OrderItem toDomain(OrderItemDocument document);
}
