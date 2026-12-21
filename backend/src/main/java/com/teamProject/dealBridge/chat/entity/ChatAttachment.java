package com.teamProject.dealBridge.chat.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

/** 담당 B | 채팅 메시지에 첨부된 파일 정보 관리 */
@Entity
@Table(name = "chat_attachments")
public class ChatAttachment {

    // 첨부파일 PK
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    // 첨부파일이 속한 채팅 메시지
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "message_id", nullable = false)
    private ChatMessage message;

    // 사용자가 업로드한 원본 파일명
    @Column(name = "original_name", nullable = false, length = 255)
    private String originalName;

    // 서버에 저장되는 고유 파일명 (UUID)
    @Column(name = "stored_name", nullable = false, length = 255)
    private String storedName;

    // 서버 내부 파일 저장 상대 경로
    @Column(name = "file_path", nullable = false, length = 500)
    private String filePath;

    // 파일 MIME 타입
    @Column(name = "content_type", nullable = false, length = 150)
    private String contentType;

    // 파일 크기 (Byte)
    @Column(name = "file_size", nullable = false)
    private Long fileSize;

    // 첨부파일 등록 시간
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;


    // JPA 기본 생성자
    protected ChatAttachment() {}


    // 첨부파일 생성자
    public ChatAttachment(ChatMessage message,
                          String originalName,
                          String storedName,
                          String filePath,
                          String contentType,
                          Long fileSize) {

        this.message = message;
        this.originalName = originalName;
        this.storedName = storedName;
        this.filePath = filePath;
        this.contentType = contentType;
        this.fileSize = fileSize;
    }


    // DB 저장 전 등록 시간 자동 설정
    @PrePersist
    void createdAt() {
        this.createdAt = LocalDateTime.now();
    }


    // Getter
    public Long getId() {return id;}
    public ChatMessage getMessage() {return message;}
    public String getOriginalName() {return originalName;}
    public String getStoredName() {return storedName;}
    public String getFilePath() {return filePath;}
    public String getContentType() {return contentType;}
    public Long getFileSize() {return fileSize;}
    public LocalDateTime getCreatedAt() {return createdAt;}
}