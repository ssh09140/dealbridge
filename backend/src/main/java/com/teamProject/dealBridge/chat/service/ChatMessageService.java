package com.teamProject.dealBridge.chat.service;

import com.teamProject.dealBridge.business.entity.Business;
import com.teamProject.dealBridge.business.service.BusinessBlockService;
import com.teamProject.dealBridge.chat.dto.ChatMessageResponse;
import com.teamProject.dealBridge.chat.dto.ChatMessageSendRequest;
import com.teamProject.dealBridge.chat.entity.ChatMessage;
import com.teamProject.dealBridge.chat.entity.ChatRoom;
import com.teamProject.dealBridge.chat.event.ChatMessageSavedEvent;
import com.teamProject.dealBridge.chat.repository.ChatMessageRepository;
import com.teamProject.dealBridge.chat.repository.ChatRoomRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

/** 담당 B | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
@Service
public class ChatMessageService {

    private final ChatRoomRepository chatRoomRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final ApplicationEventPublisher applicationEventPublisher;
    private final BusinessBlockService businessBlockService;

    public ChatMessageService(ChatRoomRepository chatRoomRepository, ChatMessageRepository chatMessageRepository, ApplicationEventPublisher applicationEventPublisher, BusinessBlockService businessBlockService) {
        this.chatRoomRepository = chatRoomRepository;
        this.chatMessageRepository = chatMessageRepository;
        this.applicationEventPublisher = applicationEventPublisher;
        this.businessBlockService = businessBlockService;
        }


    // 참여 채팅방 메세지 최신순 20개 나열
    @Transactional(readOnly = true)
    public List<ChatMessageResponse> getMessages(Long myBusinessId, Long roomId, Long beforeId) {
    ChatRoom room = chatRoomRepository.findById(roomId).orElseThrow(() -> new ResponseStatusException(
            HttpStatus.NOT_FOUND, "일치하는 방이 존재하지 않음"));

        // 두 참여 업체 중 내 id 없으면 조회거부
        if (!room.getBusinessLow().getId().equals(myBusinessId) && !room.getBusinessHigh().getId().equals(myBusinessId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "이 채팅방의 참여자가 아닙니다."
            );
        }

        Pageable pageable = PageRequest.of(0, 20);
        List<ChatMessage> messages;

        if(beforeId == null) {
            // 처음 방 열었을 때 가장 최근 메세지 가져오기
            messages = chatMessageRepository.findChatMessageByRoomIdOrderByIdDesc(roomId, pageable);
        }
        else {
            // 이전 대화 불러올때 beforeId 보다 작은 id 메세지만 가져오기
            messages = chatMessageRepository.findChatMessageByRoomIdAndIdLessThanOrderByIdDesc(roomId, beforeId, pageable);
        }

        // 메세지 응답DTO로 담아서 리턴
        List<ChatMessageResponse> responses = new ArrayList<>();
        for(ChatMessage message : messages) {
            responses.add(ChatMessageResponse.from(message));
        }
        return responses;
    }

    // 로그인한 업체가 보낸 메세지 한건 저장
    @Transactional
    public ChatMessageResponse sendMessage(Long myBusinessId, ChatMessageSendRequest request) {
        ChatRoom room = chatRoomRepository.findById(request.roomId()).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "방없음"
        ));


        // 방의 두 업체 중 로그인한 업체를 발신자로 정함
        Business sender;
        if (room.getBusinessLow().getId().equals(myBusinessId)) {
            sender = room.getBusinessLow();
        } else if (room.getBusinessHigh().getId().equals(myBusinessId)) {
            sender = room.getBusinessHigh();
        } else {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "이 채팅방의 참여자가 아닙니다."
            );
        }

        // 발신자가 방 참여자인지 확인한 뒤, 이 방의 두 업체 사이에 차단이 있는지 검사
        businessBlockService.checkChatAllowed(
                room.getBusinessLow().getId(),
                room.getBusinessHigh().getId()
        );

        ChatMessage message = new ChatMessage(room, sender, request.content());
        ChatMessage savedMessage = chatMessageRepository.save(message);

        ChatMessageResponse response = ChatMessageResponse.from(savedMessage);

        String lowUserEmail = room.getBusinessLow().getUser().getEmail();
        String highUserEmail = room.getBusinessHigh().getUser().getEmail();

        ChatMessageSavedEvent event = new ChatMessageSavedEvent(response, lowUserEmail, highUserEmail);
        applicationEventPublisher.publishEvent(event);

        return response;

    }
}
