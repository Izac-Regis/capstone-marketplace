package com.capstone.marketplace.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Product {

    private String id;
    private String sellerId;
    private String name;
    private String description;
    private BigDecimal price;
    private Integer stock;
    private List<String> images;
    private String category;
    private ProductStatus status;
    private Instant createdAt;
    private Instant updatedAt;

    public enum ProductStatus {
        ACTIVE, INACTIVE
    }
}
