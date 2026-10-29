package com.capstone.marketplace.domain.repository;

import com.capstone.marketplace.domain.model.Payment;

import java.util.Optional;

public interface PaymentRepository {

    Optional<Payment> findByOrderId(String orderId);

    Payment save(Payment payment);
}
