package com.teamProject.dealBridge.business.service;

import com.teamProject.dealBridge.business.dto.ReviewCreateRequest;
import com.teamProject.dealBridge.business.dto.ReviewUpdateRequest;
import com.teamProject.dealBridge.business.dto.ReviewResponse;
import com.teamProject.dealBridge.business.dto.ReviewSummaryResponse;
import com.teamProject.dealBridge.business.entity.Business;
import com.teamProject.dealBridge.business.entity.Review;
import com.teamProject.dealBridge.business.repository.BusinessRepository;
import com.teamProject.dealBridge.business.repository.ReviewRepository;
import com.teamProject.dealBridge.business.repository.ReviewCommentRepository;
import com.teamProject.dealBridge.chat.entity.ChatRoom;
import com.teamProject.dealBridge.chat.repository.ChatRoomRepository;
import com.teamProject.dealBridge.chat.repository.ChatMessageRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/** 담당 C | 업체 평가 Service */
@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ReviewCommentRepository reviewCommentRepository;
    private final BusinessRepository businessRepository;
    private final ChatRoomRepository chatRoomRepository;
    private final ChatMessageRepository chatMessageRepository;

    // 생성자 주입
    public ReviewService(
            ReviewRepository reviewRepository,
            ReviewCommentRepository reviewCommentRepository,
            BusinessRepository businessRepository,
            ChatRoomRepository chatRoomRepository,
            ChatMessageRepository chatMessageRepository
    ) {
        this.reviewRepository = reviewRepository;
        this.reviewCommentRepository = reviewCommentRepository;
        this.businessRepository = businessRepository;
        this.chatRoomRepository = chatRoomRepository;
        this.chatMessageRepository = chatMessageRepository;
    }

    // 특정 업체가 받은 평가 목록 조회
    @Transactional(readOnly = true)
    public List<ReviewResponse> getReviews(
            Long targetBusinessId,
            String sort
    ) {

        findBusiness(targetBusinessId);

        List<Review> reviews;

        if ("high".equals(sort)) {

            reviews = reviewRepository
                    .findByTargetBusinessIdOrderByRatingDescCreatedAtDescIdDesc(
                            targetBusinessId
                    );

        } else if ("low".equals(sort)) {

            reviews = reviewRepository
                    .findByTargetBusinessIdOrderByRatingAscCreatedAtDescIdDesc(
                            targetBusinessId
                    );

        } else {

            reviews = reviewRepository
                    .findByTargetBusinessIdOrderByCreatedAtDescIdDesc(
                            targetBusinessId
                    );
        }

        List<ReviewResponse> responses = new ArrayList<>();

        for (Review review : reviews) {
            responses.add(toResponse(review));
        }

        return responses;
    }

    // 특정 업체의 평균 별점 및 평가 개수 조회
    @Transactional(readOnly = true)
    public ReviewSummaryResponse getReviewSummary(
            Long targetBusinessId
    ) {

        findBusiness(targetBusinessId);

        Double averageRating = reviewRepository
                .findAverageRatingByBusinessId(targetBusinessId);

        long reviewCount = reviewRepository
                .countByTargetBusinessId(targetBusinessId);

        return new ReviewSummaryResponse(
                targetBusinessId,
                averageRating,
                reviewCount
        );
    }

    // 평가 작성 가능 여부 확인
    @Transactional(readOnly = true)
    public boolean canWriteReview(
            Long myBusinessId,
            Long targetBusinessId
    ) {

        findBusiness(targetBusinessId);

        // 로그인한 업체가 없는 경우
        if (myBusinessId == null) {
            return false;
        }

        // 자기 업체 평가 방지
        if (myBusinessId.equals(targetBusinessId)) {
            return false;
        }

        // 이미 평가를 작성한 경우
        if (reviewRepository
                .existsByReviewerBusinessIdAndTargetBusinessId(
                        myBusinessId,
                        targetBusinessId
                )) {

            return false;
        }

        // 양쪽 업체가 메시지를 주고받았는지 확인
        return hasMutualMessages(
                myBusinessId,
                targetBusinessId
        );
    }

    // 평가 등록
    @Transactional
    public ReviewResponse createReview(
            Long myBusinessId,
            Long targetBusinessId,
            ReviewCreateRequest request
    ) {

        Business reviewer = findBusiness(myBusinessId);
        Business target = findBusiness(targetBusinessId);

        // 자기 업체 평가 방지
        if (myBusinessId.equals(targetBusinessId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "자기 업체는 평가할 수 없습니다."
            );
        }

        // 채팅 이력 확인
        if (!hasMutualMessages(
                myBusinessId,
                targetBusinessId
        )) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "서로 메시지를 주고받은 업체만 평가할 수 있습니다."
            );
        }

        // 중복 평가 방지
        if (reviewRepository
                .existsByReviewerBusinessIdAndTargetBusinessId(
                        myBusinessId,
                        targetBusinessId
                )) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 해당 업체에 평가를 작성했습니다."
            );
        }

        // 평가 객체 생성
        Review review = new Review(
                reviewer,
                target,
                request.rating(),
                request.content().strip()
        );

        // 평가 저장
        Review savedReview;

        try {
            savedReview = reviewRepository.saveAndFlush(review);

        } catch (DataIntegrityViolationException e) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "평가 저장 중 데이터 제약조건 충돌이 발생했습니다.",
                    e
            );
        }

        return toResponse(savedReview);
    }

    // 평가 수정
    @Transactional
    public ReviewResponse updateReview(
            Long myBusinessId,
            Long targetBusinessId,
            Long reviewId,
            ReviewUpdateRequest request
    ) {

        Review review = findReview(
                targetBusinessId,
                reviewId
        );

        // 작성자 권한 확인
        validateReviewOwner(review, myBusinessId);

        // 별점 및 평가 내용 수정
        review.update(
                request.rating(),
                request.content().strip()
        );

        // 수정 내용을 DB에 반영
        reviewRepository.flush();

        return toResponse(review);
    }

    // 평가 삭제
    @Transactional
    public void deleteReview(
            Long myBusinessId,
            Long targetBusinessId,
            Long reviewId
    ) {

        Review review = findReview(
                targetBusinessId,
                reviewId
        );

        // 작성자 권한 확인
        validateReviewOwner(review, myBusinessId);

        // 평가 삭제
        // 해당 평가의 댓글은 DB에서 자동 삭제
        reviewRepository.delete(review);
    }

    // 두 업체가 실제 메시지를 주고받았는지 확인
    private boolean hasMutualMessages(
            Long myBusinessId,
            Long targetBusinessId
    ) {

        Long lowId = Math.min(
                myBusinessId,
                targetBusinessId
        );

        Long highId = Math.max(
                myBusinessId,
                targetBusinessId
        );

        // 두 업체 사이의 채팅방 조회
        Optional<ChatRoom> room = chatRoomRepository
                .findChatRoomByBusinessHighIdAndBusinessLowId(
                        highId,
                        lowId
                );

        // 채팅방이 없는 경우
        if (room.isEmpty()) {
            return false;
        }

        Long roomId = room.get().getId();

        // 내가 메시지를 보냈는지 확인
        boolean myMessage = chatMessageRepository
                .existsByRoomIdAndSenderBusinessId(
                        roomId,
                        myBusinessId
                );

        // 상대 업체가 메시지를 보냈는지 확인
        boolean otherMessage = chatMessageRepository
                .existsByRoomIdAndSenderBusinessId(
                        roomId,
                        targetBusinessId
                );

        return myMessage && otherMessage;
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

    // 평가 작성자 권한 확인
    private void validateReviewOwner(
            Review review,
            Long myBusinessId
    ) {

        if (!review.getReviewerBusiness().getId()
                .equals(myBusinessId)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "평가 작성자만 수정하거나 삭제할 수 있습니다."
            );
        }
    }

    // Entity를 응답 DTO로 변환
    private ReviewResponse toResponse(Review review) {

        long commentCount = reviewCommentRepository
                .countByReviewId(review.getId());

        return ReviewResponse.from(
                review,
                commentCount
        );
    }
}