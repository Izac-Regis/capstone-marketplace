package com.capstone.marketplace.infrastructure.persistence.mapper;

import com.capstone.marketplace.domain.model.Payment;
import com.capstone.marketplace.infrastructure.persistence.document.PaymentDocument;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface PaymentPersistenceMapper {

    PaymentDocument toDocument(Payment payment);

    Payment toDomain(PaymentDocument document);
}
