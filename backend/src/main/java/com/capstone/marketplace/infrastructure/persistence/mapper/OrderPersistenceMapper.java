package com.capstone.marketplace.infrastructure.persistence.mapper;

import com.capstone.marketplace.domain.model.Order;
import com.capstone.marketplace.infrastructure.persistence.document.OrderDocument;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface OrderPersistenceMapper {

    OrderDocument toDocument(Order order);

    Order toDomain(OrderDocument document);
}
