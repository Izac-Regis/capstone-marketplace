package com.capstone.marketplace.infrastructure.persistence;

import com.capstone.marketplace.domain.repository.UserRepository;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.infrastructure.persistence.mapper.UserPersistenceMapper;
import com.capstone.marketplace.infrastructure.persistence.repository.UserMongoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class UserRepositoryImpl implements UserRepository {

    private final UserMongoRepository repository;
    private final UserPersistenceMapper mapper;

    @Override
    public Optional<User> findById(String id) {
        return repository.findById(id).map(mapper::toDomain);
    }

    @Override
    public Optional<User> findByEmailIgnoreCase(String email) {
        return repository.findByEmailIgnoreCase(email).map(mapper::toDomain);
    }

    @Override
    public boolean existsByEmailIgnoreCase(String email) {
        return repository.existsByEmailIgnoreCase(email);
    }

    @Override
    public List<User> findAllByIds(Collection<String> ids) {
        return repository.findAllById(ids).stream().map(mapper::toDomain).toList();
    }

    @Override
    public User save(User user) {
        return mapper.toDomain(repository.save(mapper.toDocument(user)));
    }
}
