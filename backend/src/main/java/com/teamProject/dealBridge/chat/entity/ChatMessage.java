package com.teamProject.dealBridge.chat.entity;

import com.teamProject.dealBridge.business.entity.Business;
import jakarta.persistence.*;
import org.hibernate.annotations.BatchSize;
import org.hibernate.annotations.Check;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/** 담당 B | 채팅 메시지 및 첨부파일 관리 */
@Entity
@Table(name = "chat_messages", indexes = {
        @Index(name = "idx_chat_messages_room_id",
                columnList = "room_id, id")
})
@Check(constraints = "TRIM(content) <> ''")
public class ChatMessage {

    // 채팅 메시지 PK
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    // 메시지가 속한 채팅방
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "room_id", nullable = false)
    private ChatRoom room;

    // 메시지를 보낸 업체
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sender_business_id", nullable = false)
    private Business senderBusiness;

    // 메시지 내용 (파일만 전송하는 경우 null 허용)
    @Column(length = 2000)
    private String content;

    // [추가] 메시지에 첨부된 파일 목록
    @OneToMany(mappedBy = "message", cascade = CascadeType.PERSIST)
    @OrderBy("id ASC")
    @BatchSize(size = 20)
    private List<ChatAttachment> attachments = new ArrayList<>();

    // 메시지 생성 시간
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;


    // JPA 기본 생성자
    protected ChatMessage() {}


    // 채팅 메시지 생성자
    public ChatMessage(ChatRoom room, Business senderBusiness, String content) {
        this.room = room;
        this.senderBusiness = senderBusiness;
        this.content = content;
    }


    // [추가] 메시지에 첨부파일 추가
    public void addAttachment(String originalName,
                              String storedName,
                              String filePath,
                              String contentType,
                              Long fileSize) {

        ChatAttachment attachment = new ChatAttachment(
                this,
                originalName,
                storedName,
                filePath,
                contentType,
                fileSize
        );

        this.attachments.add(attachment);
    }


    // DB 저장 전 생성 시간 자동 설정
    @PrePersist
    void createdAt() {
        this.createdAt = LocalDateTime.now();
    }


    // Getter
    public Long getId() {return id;}
    public ChatRoom getRoom() {return room;}
    public Business getSenderBusiness() {return senderBusiness;}
    public String getContent() {return content;}
    public LocalDateTime getCreatedAt() {return createdAt;}

    // [추가] 첨부파일 목록 조회
    public List<ChatAttachment> getAttachments() {return attachments;}
}