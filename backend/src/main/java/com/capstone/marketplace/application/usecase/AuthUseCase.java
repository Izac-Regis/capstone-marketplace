package com.capstone.marketplace.application.usecase;

import com.capstone.marketplace.application.dto.user.LoginCommand;
import com.capstone.marketplace.application.dto.user.LoginResult;
import com.capstone.marketplace.application.service.AuthService;

public class AuthUseCase {

    private final AuthService authService;

    public AuthUseCase(AuthService authService) {
        this.authService = authService;
    }

    public LoginResult login(LoginCommand command) {
        return authService.login(command);
    }
}
