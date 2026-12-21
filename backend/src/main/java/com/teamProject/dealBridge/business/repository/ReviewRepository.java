package com.teamProject.dealBridge.business.repository;

import com.teamProject.dealBridge.business.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

/** 담당 C | 업체 평가 Repository */
public interface ReviewRepository extends JpaRepository<Review, Long> {

    // 특정 업체가 받은 평가 목록 조회 (최신순)
    List<Review> findByTargetBusinessIdOrderByCreatedAtDescIdDesc(
            Long targetBusinessId
    );

    // 특정 업체가 받은 평가 목록 조회 (별점 높은 순)
    List<Review> findByTargetBusinessIdOrderByRatingDescCreatedAtDescIdDesc(
            Long targetBusinessId
    );

    // 특정 업체가 받은 평가 목록 조회 (별점 낮은 순)
    List<Review> findByTargetBusinessIdOrderByRatingAscCreatedAtDescIdDesc(
            Long targetBusinessId
    );

    // 동일한 상대 업체에 이미 평가를 작성했는지 확인
    boolean existsByReviewerBusinessIdAndTargetBusinessId(
            Long reviewerBusinessId,
            Long targetBusinessId
    );

    // 내가 특정 업체에 작성한 평가 조회
    Optional<Review> findByReviewerBusinessIdAndTargetBusinessId(
            Long reviewerBusinessId,
            Long targetBusinessId
    );

    // 특정 업체가 받은 평가 개수 조회
    long countByTargetBusinessId(Long targetBusinessId);

    // 특정 업체가 받은 평가의 평균 별점 조회
    @Query("SELECT AVG(r.rating) FROM Review r " +
            "WHERE r.targetBusiness.id = :businessId")
    Double findAverageRatingByBusinessId(
            @Param("businessId") Long businessId
    );
}