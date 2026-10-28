package com.capstone.marketplace.infrastructure.repository;

import com.capstone.marketplace.domain.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends MongoRepository<Order, String> {

    Page<Order> findByBuyerId(String buyerId, Pageable pageable);

    Optional<Order> findByIdAndBuyerId(String id, String buyerId);

    List<Order> findByBuyerIdAndStatus(String buyerId, Order.OrderStatus status);
}
