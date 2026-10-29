package com.capstone.marketplace.infrastructure.persistence.repository;

import com.capstone.marketplace.infrastructure.persistence.document.OrderItemDocument;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderItemMongoRepository extends MongoRepository<OrderItemDocument, String> {

    List<OrderItemDocument> findByOrderId(String orderId);

    List<OrderItemDocument> findBySellerId(String sellerId);

    List<OrderItemDocument> findByOrderIdAndSellerId(String orderId, String sellerId);

    List<OrderItemDocument> findByProductId(String productId);

    List<OrderItemDocument> findByOrderIdIn(List<String> orderIds);
}
