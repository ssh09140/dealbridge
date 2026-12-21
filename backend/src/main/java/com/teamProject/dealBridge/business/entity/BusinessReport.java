package com.teamProject.dealBridge.business.entity;

import jakarta.persistence.*;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Entity
@Table(name = "business_reports")
public class BusinessReport {
    // 신고 처리 상태. 새 신고는 항상 PENDING(접수 대기)으로 시작
    public enum Status {
        PENDING, RESOLVED, REJECTED
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reporter_business_id", nullable = false)
    private Business reporter;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "target_business_id", nullable = false)
    private Business target;

    @Column(nullable = false, length = 50)
    private String reason;

    @Column(length = 1000)
    private String detail;

    // DB에 enum 이름(PENDING 등)을 문자열로 저장
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Status status = Status.PENDING;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    protected BusinessReport() {}

    public BusinessReport(Business reporter, Business target, String reason, String detail) {
        this.reporter = reporter;
        this.target = target;
        this.reason = reason;
        this.detail = detail;
    }

    @PrePersist
    public void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
