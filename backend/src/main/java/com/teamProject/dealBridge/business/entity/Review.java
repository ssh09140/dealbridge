package com.teamProject.dealBridge.business.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.Check;

import java.time.LocalDateTime;

/** 담당 C | 업체 평가 Entity */
@Entity
@Table(name = "reviews", uniqueConstraints = {
        @UniqueConstraint(
                name = "uk_reviews_reviewer_target",
                columnNames = {
                        "reviewer_business_id",
                        "target_business_id"
                }
        )
})
@Check(constraints = "rating BETWEEN 1 AND 5 "
        + "AND reviewer_business_id <> target_business_id "
        + "AND CHAR_LENGTH(TRIM(content)) > 0")
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    // 평가를 작성한 업체
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "reviewer_business_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_reviews_reviewer"
            )
    )
    private Business reviewerBusiness;

    // 평가를 받는 업체
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "target_business_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_reviews_target"
            )
    )
    private Business targetBusiness;

    // 별점 (1~5점)
    @Column(nullable = false, columnDefinition = "TINYINT")
    private Integer rating;

    // 평가 내용
    @Column(nullable = false, length = 500)
    private String content;

    // 평가 작성 시간
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // 평가 수정 시간
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    protected Review() {}

    // 평가 생성자
    public Review(
            Business reviewerBusiness,
            Business targetBusiness,
            Integer rating,
            String content
    ) {
        this.reviewerBusiness = reviewerBusiness;
        this.targetBusiness = targetBusiness;
        this.rating = rating;
        this.content = content;
    }

    // 최초 저장 시 작성 시간과 수정 시간 설정
    @PrePersist
    void createdAt() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = this.createdAt;
    }

    // 평가 수정 시 수정 시간 갱신
    @PreUpdate
    void updatedAt() {
        this.updatedAt = LocalDateTime.now();
    }

    // 평가 수정
    public void update(Integer rating, String content) {
        this.rating = rating;
        this.content = content;
    }

    // Getter
    public Long getId() {
        return id;
    }

    public Business getReviewerBusiness() {
        return reviewerBusiness;
    }

    public Business getTargetBusiness() {
        return targetBusiness;
    }

    public Integer getRating() {
        return rating;
    }

    public String getContent() {
        return content;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}