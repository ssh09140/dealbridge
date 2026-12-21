package com.teamProject.dealBridge.chat.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

/** 담당 B | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
public record ChatRoomCreateRequest(
        @NotNull
        @Positive
        Long counterpartyBusinessId // 채팅 시작 할 상대 업체의 PK
) {

}
