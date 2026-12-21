package com.teamProject.dealBridge.business.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.Check;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import java.time.LocalDateTime;

/** 담당 C | 업체 평가 댓글 Entity */
@Entity
@Table(name = "review_comments")
@Check(constraints = "CHAR_LENGTH(TRIM(content)) > 0")
public class ReviewComment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    // 댓글이 작성된 평가
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "review_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_review_comments_review"
            )
    )
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Review review;

    // 댓글을 작성한 업체
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "author_business_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_review_comments_author"
            )
    )
    private Business authorBusiness;

    // 댓글 내용
    @Column(nullable = false, length = 500)
    private String content;

    // 댓글 작성 시간
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // 댓글 수정 시간
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    protected ReviewComment() {}

    // 댓글 생성자
    public ReviewComment(
            Review review,
            Business authorBusiness,
            String content
    ) {
        this.review = review;
        this.authorBusiness = authorBusiness;
        this.content = content;
    }

    // 최초 저장 시 작성 시간과 수정 시간 설정
    @PrePersist
    void createdAt() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = this.createdAt;
    }

    // 댓글 수정 시 수정 시간 갱신
    @PreUpdate
    void updatedAt() {
        this.updatedAt = LocalDateTime.now();
    }

    // 댓글 수정
    public void update(String content) {
        this.content = content;
    }

    // Getter
    public Long getId() {
        return id;
    }

    public Review getReview() {
        return review;
    }

    public Business getAuthorBusiness() {
        return authorBusiness;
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