package com.capstone.marketplace.infrastructure.web.dto.product;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductPatchRequest {

    private String name;

    private String description;

    @DecimalMin(value = "0.01", message = "O preço deve ser maior que zero.")
    private BigDecimal price;

    @Min(value = 0, message = "O estoque não pode ser negativo.")
    private Integer stock;

    private Boolean isActive;
}
