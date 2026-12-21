package com.teamProject.dealBridge.chat.controller;

import com.teamProject.dealBridge.auth.service.AuthService;
import com.teamProject.dealBridge.business.dto.BusinessResponse;
import com.teamProject.dealBridge.business.entity.Business;
import com.teamProject.dealBridge.business.service.BusinessService;
import com.teamProject.dealBridge.chat.dto.ChatRoomCreateRequest;
import com.teamProject.dealBridge.chat.dto.ChatRoomResponse;
import com.teamProject.dealBridge.chat.service.ChatRoomService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

/** 담당 B | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
@RestController
@RequestMapping("/api/chat/rooms")
public class ChatRoomController {
    private final ChatRoomService chatRoomService;
    private final AuthService authService;
    public ChatRoomController(ChatRoomService chatRoomService, AuthService authService) {
        this.chatRoomService = chatRoomService;
        this.authService = authService;
    }

    @PostMapping
    public ChatRoomResponse getOrCreateRoom(Principal principal, @Valid @RequestBody ChatRoomCreateRequest roomCreateRequest) {
        Long myBusinessId = authService.me(principal).businessId();
        return chatRoomService.getOrCreateRoom(myBusinessId, roomCreateRequest.counterpartyBusinessId());
    }

    @GetMapping
    public List<ChatRoomResponse> getRooms(Principal principal) {
        Long myBusinessId = authService.me(principal).businessId();
        return chatRoomService.getRooms(myBusinessId);
    }

    // 채팅방 메세지 읽음 처리
    @PatchMapping("/{roomId}/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markAsRead(Principal principal, @PathVariable Long roomId, @RequestParam Long messageId) {
        Long myBusinessId = authService.me(principal).businessId();
        chatRoomService.markAsRead(myBusinessId, roomId, messageId);
    }

}
