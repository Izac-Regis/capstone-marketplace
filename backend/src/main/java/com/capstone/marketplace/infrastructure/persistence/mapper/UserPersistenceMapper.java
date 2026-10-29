package com.capstone.marketplace.infrastructure.persistence.mapper;

import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.infrastructure.persistence.document.UserDocument;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface UserPersistenceMapper {

    UserDocument toDocument(User user);

    User toDomain(UserDocument document);

    UserDocument.Profile toDocument(User.Profile profile);

    User.Profile toDomain(UserDocument.Profile profile);

    UserDocument.Address toDocument(User.Address address);

    User.Address toDomain(UserDocument.Address address);
}
