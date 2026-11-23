package com.capstone.marketplace.application.usecase;

import com.capstone.marketplace.application.dto.product.ImageUploadCommand;
import com.capstone.marketplace.application.dto.user.RegisterUserCommand;
import com.capstone.marketplace.application.dto.user.UpdatePasswordCommand;
import com.capstone.marketplace.application.dto.user.UpdateProfileCommand;
import com.capstone.marketplace.application.dto.user.UserResult;
import com.capstone.marketplace.application.service.UserService;

public class UserUseCase {

    private final UserService userService;

    public UserUseCase(UserService userService) {
        this.userService = userService;
    }

    public UserResult register(RegisterUserCommand command) {
        return userService.register(command);
    }

    public UserResult getProfile(String userId) {
        return userService.getProfile(userId);
    }

    public UserResult updateProfile(String userId, UpdateProfileCommand command) {
        return userService.updateProfile(userId, command);
    }

    public UserResult updateProfilePhoto(String userId, ImageUploadCommand file) {
        return userService.updateProfilePhoto(userId, file);
    }

    public UserResult updatePassword(String userId, UpdatePasswordCommand command) {
        return userService.updatePassword(userId, command);
    }
}
