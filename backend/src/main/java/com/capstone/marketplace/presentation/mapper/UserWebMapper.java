package com.capstone.marketplace.presentation.mapper;

import com.capstone.marketplace.application.dto.user.LoginCommand;
import com.capstone.marketplace.application.dto.user.LoginResult;
import com.capstone.marketplace.application.dto.user.RegisterUserCommand;
import com.capstone.marketplace.application.dto.user.UpdatePasswordCommand;
import com.capstone.marketplace.application.dto.user.UpdateProfileCommand;
import com.capstone.marketplace.application.dto.user.UserResult;
import com.capstone.marketplace.application.dto.user.UserSummary;
import com.capstone.marketplace.presentation.dto.user.LoginRequest;
import com.capstone.marketplace.presentation.dto.user.LoginResponse;
import com.capstone.marketplace.presentation.dto.user.UpdatePasswordRequest;
import com.capstone.marketplace.presentation.dto.user.UpdateProfileRequest;
import com.capstone.marketplace.presentation.dto.user.UserRegisterRequest;
import com.capstone.marketplace.presentation.dto.user.UserResponse;
import com.capstone.marketplace.presentation.dto.user.UserSummaryResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface UserWebMapper {

    RegisterUserCommand toCommand(UserRegisterRequest request);

    LoginCommand toCommand(LoginRequest request);

    UpdateProfileCommand toCommand(UpdateProfileRequest request);

    UpdatePasswordCommand toCommand(UpdatePasswordRequest request);

    @Mapping(target = "tipoToken", source = "tokenType")
    LoginResponse toResponse(LoginResult result);

    UserResponse toResponse(UserResult result);

    UserSummaryResponse toResponse(UserSummary summary);
}
