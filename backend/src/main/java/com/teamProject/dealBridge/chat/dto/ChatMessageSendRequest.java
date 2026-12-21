package com.teamProject.dealBridge.chat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

/** 담당 B | 채팅 메시지 전송 요청. */
public record ChatMessageSendRequest(
        @NotNull
        @Positive
        Long roomId,

        @NotBlank
        @Size(max = 2000)
        String content
) {
}
