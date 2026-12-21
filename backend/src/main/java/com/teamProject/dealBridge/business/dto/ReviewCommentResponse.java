package com.teamProject.dealBridge.business.dto;

import com.teamProject.dealBridge.business.entity.ReviewComment;

import java.time.LocalDateTime;

/** 담당 C | 업체 평가 댓글 조회 응답 DTO */
public record ReviewCommentResponse(

        Long id,
        Long reviewId,
        Long authorBusinessId,
        String authorBusinessName,
        String content,
        LocalDateTime createdAt,
        LocalDateTime updatedAt

) {

    public static ReviewCommentResponse from(
            ReviewComment comment
    ) {

        return new ReviewCommentResponse(
                comment.getId(),
                comment.getReview().getId(),
                comment.getAuthorBusiness().getId(),
                comment.getAuthorBusiness().getName(),
                comment.getContent(),
                comment.getCreatedAt(),
                comment.getUpdatedAt()
        );
    }
}