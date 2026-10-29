package com.capstone.marketplace.infrastructure.persistence.mapper;

import com.capstone.marketplace.domain.model.Review;
import com.capstone.marketplace.infrastructure.persistence.document.ReviewDocument;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface ReviewPersistenceMapper {

    ReviewDocument toDocument(Review review);

    Review toDomain(ReviewDocument document);
}
