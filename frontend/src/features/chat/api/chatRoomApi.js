import { apiClient } from '../../../app/apiClient';
import { DEMO_MODE } from '../../../app/config';
import { demoStore } from '../../../mocks/demoStore';

// 백엔드 채팅방 응답을 프론트에서 사용하는 구조로 변환
function mapChatRoom(room) {
  return {
    roomId: room.roomId,
    counterpartyBusinessId: room.counterpartyBusinessId,

    // 상대 업체 정보
    business: {
      id: room.counterpartyBusinessId,
      name: room.counterpartyBusinessName,
      industry: room.counterpartyBusinessIndustry,
      city: room.counterpartyRegionName,
    },

    // 마지막 메시지 정보
    lastMessage: room.lastMessage,
    lastMessageAt: room.lastMessageAt,

    // [추가] 미확인 메시지 개수
    unreadCount: room.unreadCount ?? 0,

    // 마지막 메시지가 없으면 채팅방 생성 시간 사용
    updatedAt: room.lastMessageAt ?? room.createdAt,
    createdAt: room.createdAt,
  };
}

export const chatRoomApi = {

  // 내 채팅방 목록 조회
  async list() {
    if (DEMO_MODE) {
      return demoStore.rooms();
    }

    const rooms = await apiClient('/api/chat/rooms');

    return rooms.map(mapChatRoom);
  },

  // 기존 채팅방 조회 또는 새로운 채팅방 생성
  async create(counterpartyBusinessId) {
    if (DEMO_MODE) {
      return demoStore.startChat(counterpartyBusinessId);
    }

    const room = await apiClient('/api/chat/rooms', {
      method: 'POST',
      body: { counterpartyBusinessId },
    });

    return mapChatRoom(room);
  },

  // [추가] 채팅방 메시지 읽음 처리
  async markAsRead(roomId, messageId) {
    if (DEMO_MODE) {
      return;
    }

    await apiClient(`/api/chat/rooms/${roomId}/read?messageId=${messageId}`, {
      method: 'PATCH',
    });
  },
};