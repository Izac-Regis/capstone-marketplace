package com.capstone.marketplace.infrastructure.web.dto.favorite;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FavoriteItemResponse {

    private String productId;
    private String name;
    private BigDecimal price;
    private Boolean isActive;
}
