package com.capstone.marketplace.infrastructure.persistence.mapper;

import com.capstone.marketplace.domain.model.Favorite;
import com.capstone.marketplace.infrastructure.persistence.document.FavoriteDocument;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface FavoritePersistenceMapper {

    FavoriteDocument toDocument(Favorite favorite);

    Favorite toDomain(FavoriteDocument document);
}
