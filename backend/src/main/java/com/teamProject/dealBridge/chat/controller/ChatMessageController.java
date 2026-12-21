package com.teamProject.dealBridge.chat.controller;

import com.teamProject.dealBridge.auth.service.AuthService;
import com.teamProject.dealBridge.business.service.BusinessService;
import com.teamProject.dealBridge.chat.dto.ChatMessageResponse;
import com.teamProject.dealBridge.chat.service.ChatMessageService;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

/** 담당 B | 채팅 메시지 이력. */
@RestController
@RequestMapping("/api/chat/rooms")
public class ChatMessageController {
    private final ChatMessageService chatMessageService;
    private final AuthService authService;

    public ChatMessageController(ChatMessageService chatMessageService, AuthService authService) {
        this.chatMessageService = chatMessageService;
        this.authService = authService;
    }


    @GetMapping("/{roomId}/messages")
    public List<ChatMessageResponse> getMessages(
            Principal principal,
            @PathVariable Long roomId,
            @RequestParam(required = false) Long beforeId) {

        Long myBusinessId = authService.me(principal).businessId();
        return chatMessageService.getMessages(myBusinessId, roomId, beforeId);

    }
}
