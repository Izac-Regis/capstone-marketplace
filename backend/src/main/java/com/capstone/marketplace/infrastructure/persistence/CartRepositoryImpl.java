package com.capstone.marketplace.infrastructure.persistence;

import com.capstone.marketplace.domain.repository.CartRepository;
import com.capstone.marketplace.domain.model.Cart;
import com.capstone.marketplace.infrastructure.persistence.mapper.CartPersistenceMapper;
import com.capstone.marketplace.infrastructure.persistence.repository.CartMongoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class CartRepositoryImpl implements CartRepository {

    private final CartMongoRepository repository;
    private final CartPersistenceMapper mapper;

    @Override
    public Optional<Cart> findById(String id) {
        return repository.findById(id).map(mapper::toDomain);
    }

    @Override
    public Optional<Cart> findByUserIdAndStatus(String userId, Cart.CartStatus status) {
        return repository.findByUserIdAndStatus(userId, status).map(mapper::toDomain);
    }

    @Override
    public Cart save(Cart cart) {
        return mapper.toDomain(repository.save(mapper.toDocument(cart)));
    }
}
