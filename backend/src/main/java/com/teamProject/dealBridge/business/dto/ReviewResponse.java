package com.teamProject.dealBridge.business.dto;

import com.teamProject.dealBridge.business.entity.Review;

import java.time.LocalDateTime;

/** 담당 C | 업체 평가 조회 응답 DTO */
public record ReviewResponse(

        Long id,
        Long reviewerBusinessId,
        String reviewerBusinessName,
        Long targetBusinessId,
        Integer rating,
        String content,
        long commentCount,
        LocalDateTime createdAt,
        LocalDateTime updatedAt

) {

    public static ReviewResponse from(
            Review review,
            long commentCount
    ) {

        return new ReviewResponse(
                review.getId(),
                review.getReviewerBusiness().getId(),
                review.getReviewerBusiness().getName(),
                review.getTargetBusiness().getId(),
                review.getRating(),
                review.getContent(),
                commentCount,
                review.getCreatedAt(),
                review.getUpdatedAt()
        );
    }
}