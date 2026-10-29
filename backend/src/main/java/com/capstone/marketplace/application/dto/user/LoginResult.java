package com.capstone.marketplace.application.dto.user;

import java.time.Instant;

public record LoginResult(
        String token,
        String tokenType,
        Instant expiresIn,
        UserSummary user
) {
}
