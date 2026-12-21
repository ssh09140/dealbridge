package com.teamProject.dealBridge.chat.dto;

import com.teamProject.dealBridge.business.entity.Business;
import com.teamProject.dealBridge.chat.entity.ChatAttachment;
import com.teamProject.dealBridge.chat.entity.ChatMessage;
import com.teamProject.dealBridge.chat.entity.ChatRoom;

import java.time.LocalDateTime;
import java.util.List;

/** 담당 B | 채팅방과 상대 업체 정보, 최근 메시지를 담는 응답 DTO. */
public record ChatRoomResponse(
        Long roomId,                          // 채팅방 PK
        Long counterpartyBusinessId,          // 상대 업체 PK
        String counterpartyBusinessName,      // 상대 업체명
        String counterpartyBusinessIndustry,  // 상대 업체 업종
        String counterpartyRegionName,        // 상대 업체 지역명
        String lastMessage,                   // 가장 최근 메시지 내용
        LocalDateTime lastMessageAt,          // 가장 최근 메시지 전송 시간
        LocalDateTime createdAt,              // 채팅방 생성 시간
        long unreadCount                      // 미확인 메시지 개수
) {

    public static ChatRoomResponse from(ChatRoom chatRoom,
                                        Business counterparty,
                                        ChatMessage lastMessage,
                                        long unreadCount) {

        return new ChatRoomResponse(
                chatRoom.getId(),
                counterparty.getId(),
                counterparty.getName(),
                counterparty.getIndustry(),
                counterparty.getRegion().getName(),
                getLastMessagePreview(lastMessage),
                lastMessage == null ? null : lastMessage.getCreatedAt(),
                chatRoom.getCreatedAt(),
                unreadCount
        );
    }


    // 채팅방 목록에 표시할 마지막 메시지 생성
    private static String getLastMessagePreview(ChatMessage lastMessage) {

        // 아직 메시지가 없는 채팅방
        if (lastMessage == null) {
            return null;
        }

        // 텍스트가 있으면 해당 내용 표시
        if (lastMessage.getContent() != null
                && !lastMessage.getContent().isBlank()) {
            return lastMessage.getContent();
        }

        // 첨부파일 목록 조회
        List<ChatAttachment> attachments = lastMessage.getAttachments();

        // 첨부파일도 없는 경우
        if (attachments.isEmpty()) {
            return null;
        }

        // 여러 파일을 전송한 경우
        if (attachments.size() > 1) {
            return "파일 " + attachments.size() + "개를 보냈습니다.";
        }

        // 단일 첨부파일의 MIME 타입 조회
        String contentType = attachments.get(0).getContentType();

        // 일반 이미지 파일
        if (List.of("image/jpeg", "image/png", "image/gif", "image/webp")
                .contains(contentType)) {
            return "사진을 보냈습니다.";
        }

        // CAD 도면 파일
        if (List.of("image/vnd.dwg", "image/vnd.dxf").contains(contentType)) {
            return "도면을 보냈습니다.";
        }

        // 동영상 파일
        if (contentType.startsWith("video/")) {
            return "동영상을 보냈습니다.";
        }

        // 기타 문서 및 압축파일
        return "파일을 보냈습니다.";
    }
}