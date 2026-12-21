package com.teamProject.dealBridge.business.service;

import com.teamProject.dealBridge.business.dto.ReviewCommentCreateRequest;
import com.teamProject.dealBridge.business.dto.ReviewCommentUpdateRequest;
import com.teamProject.dealBridge.business.dto.ReviewCommentResponse;
import com.teamProject.dealBridge.business.entity.Business;
import com.teamProject.dealBridge.business.entity.Review;
import com.teamProject.dealBridge.business.entity.ReviewComment;
import com.teamProject.dealBridge.business.repository.BusinessRepository;
import com.teamProject.dealBridge.business.repository.ReviewRepository;
import com.teamProject.dealBridge.business.repository.ReviewCommentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

/** 담당 C | 업체 평가 댓글 Service */
@Service
public class ReviewCommentService {

    private final ReviewCommentRepository reviewCommentRepository;
    private final ReviewRepository reviewRepository;
    private final BusinessRepository businessRepository;

    // 생성자 주입
    public ReviewCommentService(
            ReviewCommentRepository reviewCommentRepository,
            ReviewRepository reviewRepository,
            BusinessRepository businessRepository
    ) {
        this.reviewCommentRepository = reviewCommentRepository;
        this.reviewRepository = reviewRepository;
        this.businessRepository = businessRepository;
    }

    // 특정 평가의 댓글 목록 조회
    @Transactional(readOnly = true)
    public List<ReviewCommentResponse> getComments(
            Long targetBusinessId,
            Long reviewId
    ) {

        // 해당 업체의 평가인지 확인
        findReview(targetBusinessId, reviewId);

        List<ReviewComment> comments =
                reviewCommentRepository
                        .findByReviewIdOrderByCreatedAtAscIdAsc(
                                reviewId
                        );

        List<ReviewCommentResponse> responses =
                new ArrayList<>();

        for (ReviewComment comment : comments) {
            responses.add(
                    ReviewCommentResponse.from(comment)
            );
        }

        return responses;
    }

    // 댓글 등록
    @Transactional
    public ReviewCommentResponse createComment(
            Long myBusinessId,
            Long targetBusinessId,
            Long reviewId,
            ReviewCommentCreateRequest request
    ) {

        // 댓글 작성 업체 확인
        Business author = findBusiness(myBusinessId);

        // 댓글을 작성할 평가 확인
        Review review = findReview(
                targetBusinessId,
                reviewId
        );

        // 댓글 객체 생성
        ReviewComment comment = new ReviewComment(
                review,
                author,
                request.content().strip()
        );

        // 댓글 저장
        ReviewComment savedComment =
                reviewCommentRepository.save(comment);

        return ReviewCommentResponse.from(savedComment);
    }

    // 댓글 수정
    @Transactional
    public ReviewCommentResponse updateComment(
            Long myBusinessId,
            Long targetBusinessId,
            Long reviewId,
            Long commentId,
            ReviewCommentUpdateRequest request
    ) {

        // 평가 확인
        findReview(targetBusinessId, reviewId);

        // 댓글 확인
        ReviewComment comment = findComment(
                reviewId,
                commentId
        );

        // 작성자 권한 확인
        validateCommentOwner(comment, myBusinessId);

        // 댓글 내용 수정
        comment.update(request.content().strip());

        // 수정 내용 DB 반영
        reviewCommentRepository.flush();

        return ReviewCommentResponse.from(comment);
    }

    // 댓글 삭제
    @Transactional
    public void deleteComment(
            Long myBusinessId,
            Long targetBusinessId,
            Long reviewId,
            Long commentId
    ) {

        // 평가 확인
        findReview(targetBusinessId, reviewId);

        // 댓글 확인
        ReviewComment comment = findComment(
                reviewId,
                commentId
        );

        // 작성자 권한 확인
        validateCommentOwner(comment, myBusinessId);

        // 댓글 삭제
        reviewCommentRepository.delete(comment);
    }

    // 업체 존재 여부 확인
    private Business findBusiness(Long businessId) {

        if (businessId == null) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "등록된 업체 정보가 필요합니다."
            );
        }

        return businessRepository.findById(businessId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "일치하는 업체를 찾을 수 없습니다."
                ));
    }

    // 평가 존재 여부 및 평가 대상 업체 확인
    private Review findReview(
            Long targetBusinessId,
            Long reviewId
    ) {

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "일치하는 평가를 찾을 수 없습니다."
                ));

        if (!review.getTargetBusiness().getId()
                .equals(targetBusinessId)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "해당 업체의 평가가 아닙니다."
            );
        }

        return review;
    }

    // 댓글 존재 여부 및 소속 평가 확인
    private ReviewComment findComment(
            Long reviewId,
            Long commentId
    ) {

        ReviewComment comment =
                reviewCommentRepository.findById(commentId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "일치하는 댓글을 찾을 수 없습니다."
                                ));

        if (!comment.getReview().getId().equals(reviewId)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "해당 평가에 작성된 댓글이 아닙니다."
            );
        }

        return comment;
    }

    // 댓글 작성자 권한 확인
    private void validateCommentOwner(
            ReviewComment comment,
            Long myBusinessId
    ) {

        if (!comment.getAuthorBusiness().getId()
                .equals(myBusinessId)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "댓글 작성자만 수정하거나 삭제할 수 있습니다."
            );
        }
    }
}