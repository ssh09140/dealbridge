package com.teamProject.dealBridge.chat.event;

import com.teamProject.dealBridge.chat.dto.ChatMessageResponse;
import org.springframework.stereotype.Component;

/** 저장된 채팅 메시지와 이를 받을 두 회원의 로그인 이메일을 담는다. */

public record ChatMessageSavedEvent(
        ChatMessageResponse message,
        String lowUserEmail,
        String highUserEmail
) {

}