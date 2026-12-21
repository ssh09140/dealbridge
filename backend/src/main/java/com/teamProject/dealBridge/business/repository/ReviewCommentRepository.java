package com.teamProject.dealBridge.business.repository;

import com.teamProject.dealBridge.business.entity.ReviewComment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/** 담당 C | 업체 평가 댓글 Repository */
public interface ReviewCommentRepository
        extends JpaRepository<ReviewComment, Long> {

    // 특정 평가에 작성된 댓글 목록 조회 (오래된 순)
    List<ReviewComment> findByReviewIdOrderByCreatedAtAscIdAsc(
            Long reviewId
    );

    // 특정 평가에 작성된 댓글 개수 조회
    long countByReviewId(Long reviewId);
}