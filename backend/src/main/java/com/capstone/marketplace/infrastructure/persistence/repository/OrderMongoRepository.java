package com.capstone.marketplace.infrastructure.persistence.repository;

import com.capstone.marketplace.domain.model.Order;
import com.capstone.marketplace.infrastructure.persistence.document.OrderDocument;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderMongoRepository extends MongoRepository<OrderDocument, String> {

    Page<OrderDocument> findByBuyerId(String buyerId, Pageable pageable);

    Page<OrderDocument> findByIdIn(List<String> ids, Pageable pageable);

    Optional<OrderDocument> findByIdAndBuyerId(String id, String buyerId);

    List<OrderDocument> findByBuyerIdAndStatus(String buyerId, Order.OrderStatus status);
}
