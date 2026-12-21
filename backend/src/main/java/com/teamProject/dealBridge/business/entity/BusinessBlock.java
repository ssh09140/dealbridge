package com.teamProject.dealBridge.business.entity;

import jakarta.persistence.*;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Entity
@Table(
        name = "business_blocks",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_business_blocks_pair",
                columnNames = {"blocker_business_id", "blocked_business_id"}
        )
)
public class BusinessBlock {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 차단 버튼을 누른 업체
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "blocker_business_id", nullable = false)
    private Business blocker;

    // 차단 대상이 된 업체
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "blocked_business_id", nullable = false)
    private Business blocked;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    protected BusinessBlock() {}

    public BusinessBlock(Business blocker, Business blocked) {
        this.blocker = blocker;
        this.blocked = blocked;
    }

    @PrePersist
    private void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}