package com.capstone.marketplace.infrastructure.web.dto.user;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {

    private String token;

    @Builder.Default
    private String tipoToken = "Bearer";

    private Instant expiresIn;

    private UserSummaryResponse user;
}
