package com.capstone.marketplace.infrastructure.persistence;

import com.capstone.marketplace.domain.repository.PaymentRepository;
import com.capstone.marketplace.domain.model.Payment;
import com.capstone.marketplace.infrastructure.persistence.mapper.PaymentPersistenceMapper;
import com.capstone.marketplace.infrastructure.persistence.repository.PaymentMongoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class PaymentRepositoryImpl implements PaymentRepository {

    private final PaymentMongoRepository repository;
    private final PaymentPersistenceMapper mapper;

    @Override
    public Optional<Payment> findByOrderId(String orderId) {
        return repository.findByOrderId(orderId).map(mapper::toDomain);
    }

    @Override
    public Payment save(Payment payment) {
        return mapper.toDomain(repository.save(mapper.toDocument(payment)));
    }
}
