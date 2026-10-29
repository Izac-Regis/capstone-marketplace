package com.capstone.marketplace.domain.repository;

import com.capstone.marketplace.domain.model.User;

import java.util.Optional;

public interface UserRepository {

    Optional<User> findById(String id);

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    User save(User user);
}
