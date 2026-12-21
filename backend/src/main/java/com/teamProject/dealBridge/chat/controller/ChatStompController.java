package com.teamProject.dealBridge.chat.controller;

import com.teamProject.dealBridge.auth.service.AuthService;
import com.teamProject.dealBridge.chat.dto.ChatMessageResponse;
import com.teamProject.dealBridge.chat.dto.ChatMessageSendRequest;
import com.teamProject.dealBridge.chat.service.ChatMessageService;
import jakarta.validation.Valid;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

/** 담당 B | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */


@Controller
public class ChatStompController {
    private final ChatMessageService chatMessageService;
    private final AuthService authService;

    public ChatStompController(ChatMessageService chatMessageService, AuthService authService) {
        this.chatMessageService = chatMessageService;
        this.authService = authService;
    }

    @MessageMapping("/chat.send")
    public void sendMessage(Principal principal, @Valid @Payload ChatMessageSendRequest request) {
        Long myBusinessId = authService.me(principal).businessId();
        chatMessageService.sendMessage(myBusinessId, request);
    }

}
