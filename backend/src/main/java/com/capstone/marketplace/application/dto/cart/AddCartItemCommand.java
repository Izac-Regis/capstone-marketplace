package com.capstone.marketplace.application.dto.cart;

public record AddCartItemCommand(String productId, Integer quantity) {
}
