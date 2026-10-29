package com.capstone.marketplace.presentation.dto.user;

public record UserSummaryResponse(
        String id,
        String name,
        String email,
        String role
) {
}
