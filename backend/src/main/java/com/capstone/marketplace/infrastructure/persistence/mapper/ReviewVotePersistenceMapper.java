package com.capstone.marketplace.infrastructure.persistence.mapper;

import com.capstone.marketplace.domain.model.ReviewVote;
import com.capstone.marketplace.infrastructure.persistence.document.ReviewVoteDocument;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface ReviewVotePersistenceMapper {

    ReviewVoteDocument toDocument(ReviewVote reviewVote);

    ReviewVote toDomain(ReviewVoteDocument document);
}
