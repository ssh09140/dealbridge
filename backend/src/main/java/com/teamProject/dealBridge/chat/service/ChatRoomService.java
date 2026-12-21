package com.teamProject.dealBridge.chat.service;

import com.teamProject.dealBridge.business.entity.Business;
import com.teamProject.dealBridge.business.repository.BusinessRepository;
import com.teamProject.dealBridge.business.service.BusinessBlockService;
import com.teamProject.dealBridge.chat.dto.ChatRoomResponse;
import com.teamProject.dealBridge.chat.entity.ChatMessage;
import com.teamProject.dealBridge.chat.entity.ChatRoom;
import com.teamProject.dealBridge.chat.repository.ChatMessageRepository;
import com.teamProject.dealBridge.chat.repository.ChatRoomRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/** 담당 B | 채팅방 생성 및 목록 조회 */
@Service
public class ChatRoomService {

    // DI
    private final ChatRoomRepository chatRoomRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final BusinessRepository businessRepository;
    private final BusinessBlockService businessBlockService;

    public ChatRoomService(ChatRoomRepository chatRoomRepository,
                           ChatMessageRepository chatMessageRepository,
                           BusinessRepository businessRepository,
                           BusinessBlockService businessBlockService) {
        this.chatRoomRepository = chatRoomRepository;
        this.chatMessageRepository = chatMessageRepository;
        this.businessRepository = businessRepository;
        this.businessBlockService = businessBlockService;
    }

    // 기존 채팅방 조회 또는 새로운 채팅방 생성
    public ChatRoomResponse getOrCreateRoom(Long myBusinessId, Long counterpartyBusinessId) {

        // 자기 업체와의 채팅 방지
        if (myBusinessId.equals(counterpartyBusinessId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "자기 업체와 채팅할 수 없습니다."
            );
        }

        // 상대 업체와 지역 정보를 함께 조회 (수정된 부분)
        Business counterparty = businessRepository
                .findWithRegionById(counterpartyBusinessId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "일치하는 업체를 찾을 수 없습니다."
                ));

        // 채팅하기 버튼으로 이 업체와 대화를 시작할 수 있는지 확인
        businessBlockService.checkChatAllowed(myBusinessId, counterpartyBusinessId);

        // 업체 ID를 작은 순서대로 정렬
        Long lowId = Math.min(myBusinessId, counterpartyBusinessId);
        Long highId = Math.max(myBusinessId, counterpartyBusinessId);

        // 두 업체 사이의 기존 채팅방 조회
        Optional<ChatRoom> existingRoom = chatRoomRepository
                .findChatRoomByBusinessHighIdAndBusinessLowId(highId, lowId);

        ChatRoom room;

        if (existingRoom.isPresent()) {
            // 기존 채팅방이 있으면 해당 채팅방 사용
            room = existingRoom.get();

        } else {
            // 로그인한 회원의 업체 조회
            Business myBusiness = businessRepository.findById(myBusinessId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "내 업체를 찾을 수 없습니다."
                    ));

            // 업체 ID가 작은 업체를 businessLow에 저장
            ChatRoom newRoom;

            if (myBusinessId.equals(lowId)) {
                newRoom = new ChatRoom(myBusiness, counterparty);
            } else {
                newRoom = new ChatRoom(counterparty, myBusiness);
            }

            try {
                // 새로운 채팅방 저장
                room = chatRoomRepository.saveAndFlush(newRoom);

            } catch (DataIntegrityViolationException e) {
                // 동시에 같은 채팅방이 생성됐다면 먼저 생성된 채팅방 사용
                room = chatRoomRepository
                        .findChatRoomByBusinessHighIdAndBusinessLowId(highId, lowId)
                        .orElseThrow(() -> e);
            }
        }

        // 마지막 메시지 조회, 메시지가 없으면 null
        ChatMessage lastMessage = chatMessageRepository
                .findFirstByRoomIdOrderByIdDesc(room.getId())
                .orElse(null);

        // 해당 채팅방의 미확인 메시지 개수 조회
        long unreadCount = countUnreadMessages(room, myBusinessId);

        // 미확인 메시지 개수를 포함하여 채팅방 응답 DTO 반환
        return ChatRoomResponse.from(room, counterparty, lastMessage, unreadCount);
    }


    // 로그인한 업체가 참여 중인 채팅방 목록 조회
    @Transactional(readOnly = true)
    public List<ChatRoomResponse> getRooms(Long myBusinessId) {

        // 내 업체가 참여한 모든 채팅방 조회
        List<ChatRoom> rooms = chatRoomRepository
                .findChatRoomByBusinessHighIdOrBusinessLowId(myBusinessId, myBusinessId);

        List<ChatRoomResponse> newRooms = new ArrayList<>();

        for (ChatRoom room : rooms) {

            // 채팅방에 참여한 두 업체 중 상대 업체 구분
            Business counterparty;

            if (room.getBusinessLow().getId().equals(myBusinessId)) {
                counterparty = room.getBusinessHigh();
            } else {
                counterparty = room.getBusinessLow();
            }

            // 해당 채팅방의 마지막 메시지 조회
            ChatMessage lastMessage = chatMessageRepository
                    .findFirstByRoomIdOrderByIdDesc(room.getId())
                    .orElse(null);

            // 해당 채팅방의 미확인 메시지 개수 조회
            long unreadCount = countUnreadMessages(room, myBusinessId);

            //  미확인 메시지 개수를 포함하여 리스트에 추가
            newRooms.add(ChatRoomResponse.from(room, counterparty, lastMessage, unreadCount));
        }

        return newRooms;
    }


    // 해당 채팅방에서 상대 업체가 보낸 미확인 메시지 개수 조회
    private long countUnreadMessages(ChatRoom room, Long myBusinessId) {

        // 내 업체가 마지막으로 읽은 메시지 ID 조회
        Long lastReadMessageId = room.getLastReadMessageId(myBusinessId);

        // 한 번도 읽지 않았다면 처음부터 조회
        if (lastReadMessageId == null) {
            lastReadMessageId = 0L;
        }

        // 내가 보낸 메시지를 제외하고 마지막으로 읽은 메시지 이후의 개수 반환
        return chatMessageRepository.countByRoomIdAndSenderBusinessIdNotAndIdGreaterThan(
                room.getId(),
                myBusinessId,
                lastReadMessageId
        );
    }

    // 채팅방 메시지 읽음 처리
    @Transactional
    public void markAsRead(Long myBusinessId, Long roomId, Long messageId) {

        // 채팅방 조회
        ChatRoom room = chatRoomRepository.findById(roomId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "채팅방을 찾을 수 없습니다."
                ));

        // 채팅방 참여 업체인지 확인
        if (!room.getBusinessLow().getId().equals(myBusinessId)
                && !room.getBusinessHigh().getId().equals(myBusinessId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "이 채팅방의 참여자가 아닙니다."
            );
        }

        // 해당 메시지가 현재 채팅방에 존재하는지 확인
        if (messageId == null || !chatMessageRepository.existsByIdAndRoomId(messageId, roomId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "해당 채팅방에 존재하지 않는 메시지입니다."
            );
        }

        // 마지막으로 읽은 메시지 ID 갱신
        room.markAsRead(myBusinessId, messageId);
    }
}