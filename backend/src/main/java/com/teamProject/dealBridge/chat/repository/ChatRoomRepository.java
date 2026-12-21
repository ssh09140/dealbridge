package com.teamProject.dealBridge.chat.repository;

import com.teamProject.dealBridge.chat.entity.ChatRoom;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/** 담당 B | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
public interface ChatRoomRepository extends JpaRepository<ChatRoom, Long> {

    Optional<ChatRoom> findChatRoomByBusinessHighIdAndBusinessLowId(Long businessHighId, Long businessLowId);
    List<ChatRoom> findChatRoomByBusinessHighIdOrBusinessLowId(Long businessHighId, Long businessLowId);
}
