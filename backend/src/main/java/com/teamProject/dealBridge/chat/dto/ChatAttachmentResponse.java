package com.teamProject.dealBridge.chat.dto;

import com.teamProject.dealBridge.chat.entity.ChatAttachment;

/** 담당 B | 채팅 첨부파일 응답 DTO */
public record ChatAttachmentResponse(
        Long id,             // 첨부파일 PK
        String originalName, // 원본 파일명
        String contentType,  // 파일 MIME 타입
        Long fileSize,       // 파일 크기(Byte)
        String downloadUrl,  // 다운로드 주소
        String previewUrl    // 미리보기 주소
) {

    // Entity → DTO 변환
    public static ChatAttachmentResponse from(ChatAttachment chatAttachment) {

        Long attachmentId = chatAttachment.getId();

        return new ChatAttachmentResponse(
                attachmentId,
                chatAttachment.getOriginalName(),
                chatAttachment.getContentType(),
                chatAttachment.getFileSize(),
                "/api/chat/attachments/" + attachmentId,
                "/api/chat/attachments/" + attachmentId + "/preview"
        );
    }
}