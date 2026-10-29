package com.capstone.marketplace.infrastructure.persistence;

import com.capstone.marketplace.domain.repository.CartItemRepository;
import com.capstone.marketplace.domain.model.CartItem;
import com.capstone.marketplace.infrastructure.persistence.mapper.CartItemPersistenceMapper;
import com.capstone.marketplace.infrastructure.persistence.repository.CartItemMongoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class CartItemRepositoryImpl implements CartItemRepository {

    private final CartItemMongoRepository repository;
    private final CartItemPersistenceMapper mapper;

    @Override
    public List<CartItem> findByCartId(String cartId) {
        return repository.findByCartId(cartId).stream().map(mapper::toDomain).toList();
    }

    @Override
    public Optional<CartItem> findByCartIdAndProductId(String cartId, String productId) {
        return repository.findByCartIdAndProductId(cartId, productId).map(mapper::toDomain);
    }

    @Override
    public CartItem save(CartItem cartItem) {
        return mapper.toDomain(repository.save(mapper.toDocument(cartItem)));
    }

    @Override
    public void deleteByCartIdAndProductId(String cartId, String productId) {
        repository.deleteByCartIdAndProductId(cartId, productId);
    }

    @Override
    public void deleteByCartId(String cartId) {
        repository.deleteByCartId(cartId);
    }
}
