package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.user.RegisterUserCommand;
import com.capstone.marketplace.application.dto.user.UpdatePasswordCommand;
import com.capstone.marketplace.application.dto.user.UpdateProfileCommand;
import com.capstone.marketplace.application.dto.user.UserResult;

public class UserService {

    public UserResult register(RegisterUserCommand command) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public UserResult getProfile(String userId) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public UserResult updateProfile(String userId, UpdateProfileCommand command) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public UserResult updatePassword(String userId, UpdatePasswordCommand command) {
        throw new UnsupportedOperationException("A ser implementado");
    }
}
