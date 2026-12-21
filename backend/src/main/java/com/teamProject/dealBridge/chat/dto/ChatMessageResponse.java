package com.teamProject.dealBridge.chat.dto;

import com.teamProject.dealBridge.chat.entity.ChatAttachment;
import com.teamProject.dealBridge.chat.entity.ChatMessage;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/** 담당 B | 저장된 채팅 메시지와 첨부파일에 대한 응답 DTO */
public record ChatMessageResponse(
        Long id,
        Long roomId,
        Long senderBusinessId,
        String content,
        LocalDateTime createdAt,
        List<ChatAttachmentResponse> attachments // 첨부파일 목록
) {

    public static ChatMessageResponse from(ChatMessage chatMessage) {

        // 첨부파일 응답 DTO를 담을 리스트 생성
        List<ChatAttachmentResponse> attachments = new ArrayList<>();

        // 해당 메시지에 첨부된 파일들을 DTO로 변환
        for (ChatAttachment attachment : chatMessage.getAttachments()) {
            attachments.add(ChatAttachmentResponse.from(attachment));
        }

        return new ChatMessageResponse(
                chatMessage.getId(), // 메시지 ID
                chatMessage.getRoom().getId(), // 채팅방 ID
                chatMessage.getSenderBusiness().getId(), // 보내는 업체 ID
                chatMessage.getContent(), // 메시지 내용
                chatMessage.getCreatedAt(), // 메시지 생성 시간
                attachments // 첨부파일 목록
        );
    }
}