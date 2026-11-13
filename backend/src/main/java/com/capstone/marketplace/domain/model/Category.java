package com.capstone.marketplace.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Category {

    private String id;
    private String name;
    private String slug;
    private String description;
    private String createdBy;
    private Instant createdAt;
    private Instant updatedAt;
}

