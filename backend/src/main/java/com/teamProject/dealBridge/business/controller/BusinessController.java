package com.teamProject.dealBridge.business.controller;

import com.teamProject.dealBridge.auth.service.AuthService;
import com.teamProject.dealBridge.business.dto.*;
import com.teamProject.dealBridge.business.service.*;
import jakarta.annotation.Resource;
import jakarta.validation.Valid;
import lombok.Getter;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

/** 담당 B | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
@RestController
@RequestMapping("/api/businesses")
public class BusinessController {

    // 생성자 주입
    private final BusinessService businessService;
    private final AuthService authService;
    private final BusinessReportService businessReportService;
    private final BusinessBlockService businessBlockService;
    private final ReviewService reviewService;
    private final ReviewCommentService reviewCommentService;

    public BusinessController(BusinessService businessService, AuthService authService, BusinessReportService businessReportService, BusinessBlockService businessBlockService, ReviewService reviewService,
                              ReviewCommentService reviewCommentService) {
        this.businessService = businessService;
        this.authService = authService;
        this.businessReportService = businessReportService;
        this.businessBlockService = businessBlockService;
        this.reviewService = reviewService;
        this.reviewCommentService = reviewCommentService;
    }


    /***********************************************************************************/


    // 업체 상세 조회
    @GetMapping("/{id}")
    public BusinessDetailResponse getBusinessDetail(@PathVariable Long id) {
        return businessService.getBusinessDetail(id);
    }

    // 특정 업체의 연락처를 조회
    @GetMapping("/{id}/contact")
    public BusinessContactResponse getBusinessContact(@PathVariable Long id) {
        return businessService.getBusinessContact(id);
    }

    // 현재 로그인한 회원이 등록한 자신의 업체 정보를 조회
    @GetMapping("/me")
    public BusinessResponse getMyBusiness(Principal principal) {
        // TODO: A 담당자 인증 기능 연동 후 아래 코드로 변경
        Long userId = authService.me(principal).id();
        return businessService.getMyBusiness(userId);
    }

    @PutMapping("/me")
    public BusinessResponse updateBusiness(Principal principal, @Valid @RequestBody BusinessUpdateRequest request) {
        // TODO: A 담당자 인증 기능 연동 후 아래 코드로 변경
        // 매개변수에 @AuthenticationPrincipal CustomUserDetails principal 추가
        // Long userId = principal.getUserId();
        Long userId = authService.me(principal).id();
        return businessService.updateBusiness(userId, request);
    }

    // 신규 업체 4개 조회
    @GetMapping("/recent")
    public List<RecentBusinessResponse> getRecentBusinesses() {
        return businessService.getRecentBusinesses();
    }

    // 신고 접수
    @PostMapping("/{id}/reports")
    @ResponseStatus(HttpStatus.CREATED)
    public void report(Principal principal, @PathVariable Long id, @Valid @RequestBody BusinessReportRequest request) {
        Long myBusinessId = authService.me(principal).businessId();
        businessReportService.report(myBusinessId, id, request);
    }

    // 차단
    @PutMapping("/{id}/block")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void block(Principal principal, @PathVariable Long id) {
        businessBlockService.block(authService.me(principal).businessId(), id);
    }

    // 차단 해제
    @DeleteMapping("/{id}/block")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unblock(Principal principal, @PathVariable Long id) {
        businessBlockService.unblock(authService.me(principal).businessId(), id);
    }

    // 차단 조회
    @GetMapping("/{id}/block")
    public BlockStatusResponse getBlockStatus(Principal principal, @PathVariable Long id) {
        return new BlockStatusResponse(businessBlockService.isBlocked(authService.me(principal).businessId(), id));
    }

    // ========================================
    // 담당 C | 업체 평가 관련 API
    // ========================================

    // 업체 평가 목록 조회
    @GetMapping("/{id}/reviews")
    public List<ReviewResponse> getReviews(
            @PathVariable Long id,
            @RequestParam(defaultValue = "recent") String sort
    ) {
        return reviewService.getReviews(id, sort);
    }

    // 업체 평균 별점 및 평가 개수 조회
    @GetMapping("/{id}/reviews/summary")
    public ReviewSummaryResponse getReviewSummary(
            @PathVariable Long id
    ) {
        return reviewService.getReviewSummary(id);
    }

    // 평가 작성 가능 여부 확인
    @GetMapping("/{id}/reviews/eligibility")
    public boolean canWriteReview(
            @PathVariable Long id,
            Principal principal
    ) {
        Long myBusinessId =
                authService.me(principal).businessId();

        return reviewService.canWriteReview(
                myBusinessId,
                id
        );
    }

    // 업체 평가 등록
    @PostMapping("/{id}/reviews")
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewResponse createReview(
            @PathVariable Long id,
            Principal principal,
            @Valid @RequestBody ReviewCreateRequest request
    ) {
        Long myBusinessId =
                authService.me(principal).businessId();

        return reviewService.createReview(
                myBusinessId,
                id,
                request
        );
    }

    // 업체 평가 수정
    @PutMapping("/{id}/reviews/{reviewId}")
    public ReviewResponse updateReview(
            @PathVariable Long id,
            @PathVariable Long reviewId,
            Principal principal,
            @Valid @RequestBody ReviewUpdateRequest request
    ) {
        Long myBusinessId =
                authService.me(principal).businessId();

        return reviewService.updateReview(
                myBusinessId,
                id,
                reviewId,
                request
        );
    }

    // 업체 평가 삭제
    @DeleteMapping("/{id}/reviews/{reviewId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteReview(
            @PathVariable Long id,
            @PathVariable Long reviewId,
            Principal principal
    ) {
        Long myBusinessId =
                authService.me(principal).businessId();

        reviewService.deleteReview(
                myBusinessId,
                id,
                reviewId
        );
    }


    // ========================================
    // 담당 C | 업체 평가 댓글 관련 API
    // ========================================

    // 평가 댓글 목록 조회
    @GetMapping("/{id}/reviews/{reviewId}/comments")
    public List<ReviewCommentResponse> getComments(
            @PathVariable Long id,
            @PathVariable Long reviewId
    ) {
        return reviewCommentService.getComments(
                id,
                reviewId
        );
    }

    // 평가 댓글 등록
    @PostMapping("/{id}/reviews/{reviewId}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewCommentResponse createComment(
            @PathVariable Long id,
            @PathVariable Long reviewId,
            Principal principal,
            @Valid @RequestBody ReviewCommentCreateRequest request
    ) {
        Long myBusinessId =
                authService.me(principal).businessId();

        return reviewCommentService.createComment(
                myBusinessId,
                id,
                reviewId,
                request
        );
    }

    // 평가 댓글 수정
    @PutMapping("/{id}/reviews/{reviewId}/comments/{commentId}")
    public ReviewCommentResponse updateComment(
            @PathVariable Long id,
            @PathVariable Long reviewId,
            @PathVariable Long commentId,
            Principal principal,
            @Valid @RequestBody ReviewCommentUpdateRequest request
    ) {
        Long myBusinessId =
                authService.me(principal).businessId();

        return reviewCommentService.updateComment(
                myBusinessId,
                id,
                reviewId,
                commentId,
                request
        );
    }

    // 평가 댓글 삭제
    @DeleteMapping("/{id}/reviews/{reviewId}/comments/{commentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteComment(
            @PathVariable Long id,
            @PathVariable Long reviewId,
            @PathVariable Long commentId,
            Principal principal
    ) {
        Long myBusinessId =
                authService.me(principal).businessId();

        reviewCommentService.deleteComment(
                myBusinessId,
                id,
                reviewId,
                commentId
        );
    }
}
