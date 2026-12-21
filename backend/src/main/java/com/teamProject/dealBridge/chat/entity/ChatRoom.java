package com.teamProject.dealBridge.chat.entity;

import com.teamProject.dealBridge.business.entity.Business;
import jakarta.persistence.*;
import org.hibernate.annotations.Check;

import java.time.LocalDateTime;

/** 담당 B | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */


@Entity
@Table(name = "chat_rooms", uniqueConstraints = {
        @UniqueConstraint(columnNames = {
                "business_low_id", "business_high_id"
        })
})
@Check(constraints = "business_low_id < business_high_id") // 채팅방 중복 방지 @Check
public class ChatRoom {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;


    // ID 가 작은 업체
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "business_low_id", nullable = false)
    private Business businessLow;


    // ID 가 큰 업체
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "business_high_id", nullable = false)
    private Business businessHigh;

    // ID가 작은 업체가 마지막으로 읽은 메시지 ID
    @Column(name = "business_low_last_read_message_id")
    private Long businessLowLastReadMessageId;

    // ID가 큰 업체가 마지막으로 읽은 메시지 ID
    @Column(name = "business_high_last_read_message_id")
    private Long businessHighLastReadMessageId;


    // 방생성 시간 컬럼
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    protected ChatRoom() {}


    // 채팅방 생성자
    public ChatRoom(Business businessLow, Business businessHigh) {
        this.businessLow = businessLow;
        this.businessHigh = businessHigh;
    }


    @PrePersist
    void createdAt() {
        this.createdAt = LocalDateTime.now();
    }


    // 해당 업체가 마지막으로 읽은 메시지 ID 조회
    public Long getLastReadMessageId(Long businessId) {
        if (businessLow.getId().equals(businessId)) {
            return businessLowLastReadMessageId;
        } else if (businessHigh.getId().equals(businessId)) {
            return businessHighLastReadMessageId;
        }

        throw new IllegalArgumentException("채팅방 참여 업체가 아닙니다.");
    }

    // 해당 업체의 메시지 읽음 처리
    public void markAsRead(Long businessId, Long messageId) {
        if (messageId == null || messageId <= 0) {
            throw new IllegalArgumentException("유효하지 않은 메시지 ID입니다.");
        }

        if (businessLow.getId().equals(businessId)) {
            if (businessLowLastReadMessageId == null
                    || messageId > businessLowLastReadMessageId) {
                this.businessLowLastReadMessageId = messageId;
            }
        } else if (businessHigh.getId().equals(businessId)) {
            if (businessHighLastReadMessageId == null
                    || messageId > businessHighLastReadMessageId) {
                this.businessHighLastReadMessageId = messageId;
            }
        } else {
            throw new IllegalArgumentException("채팅방 참여 업체가 아닙니다.");
        }
    }

    // Getter
    public Long getId() {return id;}
    public Business getBusinessLow() {return businessLow;}
    public Business getBusinessHigh() {return businessHigh;}
    public LocalDateTime getCreatedAt() {return createdAt;}
}
