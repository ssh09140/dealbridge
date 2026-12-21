package com.teamProject.dealBridge.chat.repository;

import com.teamProject.dealBridge.chat.entity.ChatMessage;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

/** 담당 B | 채팅 메시지 조회 및 저장 */
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    // 최근 메시지 목록 조회
    List<ChatMessage> findChatMessageByRoomIdOrderByIdDesc(
            Long roomId,
            Pageable pageable
    );

    // 이전 메시지 목록 조회
    List<ChatMessage> findChatMessageByRoomIdAndIdLessThanOrderByIdDesc(
            Long roomId,
            Long beforeId,
            Pageable pageable
    );

    // [수정] 가장 최근 메시지 한 건과 첨부파일 목록 함께 조회
    @Query("""
            SELECT DISTINCT m
            FROM ChatMessage m
            LEFT JOIN FETCH m.attachments
            WHERE m.room.id = :roomId
              AND m.id = (
                  SELECT MAX(m2.id)
                  FROM ChatMessage m2
                  WHERE m2.room.id = :roomId
              )
            """)
    Optional<ChatMessage> findFirstByRoomIdOrderByIdDesc(
            @Param("roomId") Long roomId
    );

    // 해당 채팅방에서 상대 업체가 보낸 미확인 메시지 개수 조회
    Long countByRoomIdAndSenderBusinessIdNotAndIdGreaterThan(
            Long roomId,
            Long myBusinessId,
            Long lastReadMessageId
    );

    // 해당 채팅방에 메시지가 존재하는지 확인
    boolean existsByIdAndRoomId(Long messageId, Long roomId);

    // 담당 C 추가: 평가 작성 권한 확인
    // 특정 채팅방에서 특정 업체가 메시지를 전송했는지 확인
    boolean existsByRoomIdAndSenderBusinessId(
            Long roomId,
            Long senderBusinessId
    );
}