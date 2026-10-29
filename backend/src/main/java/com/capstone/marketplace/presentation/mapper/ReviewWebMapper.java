package com.capstone.marketplace.presentation.mapper;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.review.CreateReviewCommand;
import com.capstone.marketplace.application.dto.review.ReviewAuthor;
import com.capstone.marketplace.application.dto.review.ReviewResult;
import com.capstone.marketplace.presentation.dto.common.PageResponse;
import com.capstone.marketplace.presentation.dto.review.ReviewAuthorSummary;
import com.capstone.marketplace.presentation.dto.review.ReviewCreateRequest;
import com.capstone.marketplace.presentation.dto.review.ReviewResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ReviewWebMapper {

    @Mapping(target = "rating", source = "nota")
    CreateReviewCommand toCommand(ReviewCreateRequest request);

    ReviewResponse toResponse(ReviewResult result);

    ReviewAuthorSummary toResponse(ReviewAuthor author);

    default PageResponse<ReviewResponse> toPageResponse(PageResult<ReviewResult> page) {
        return new PageResponse<>(
                page.content().stream().map(this::toResponse).toList(),
                page.currentPage(),
                page.pageSize(),
                page.totalPages(),
                page.totalElements()
        );
    }
}
