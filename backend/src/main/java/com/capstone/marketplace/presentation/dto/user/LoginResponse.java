package com.capstone.marketplace.presentation.dto.user;

import java.time.Instant;

public record LoginResponse(
        String token,
        String tipoToken,
        Instant expiresIn,
        UserSummaryResponse user
) {

    public LoginResponse(String token, Instant expiresIn, UserSummaryResponse user) {
        this(token, "Bearer", expiresIn, user);
    }
}
