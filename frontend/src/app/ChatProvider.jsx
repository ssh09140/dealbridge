import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

import { configureChatTransport } from '../features/chat/transport/chatSocketClient';
import { stompTransport } from '../features/chat/transport/stompTransport';
import useAuth from '../features/auth/hooks/useAuth';
import { chatRoomApi } from '../features/chat/api/chatRoomApi';
import useChatSocket from '../features/chat/transport/useChatSocket';

// 채팅 훅이 실제 STOMP 연결 기능을 사용할 수 있도록 앱 시작 시 등록한다.
configureChatTransport(stompTransport);

// 채팅 정보를 전역으로 공유하기 위한 Context
const ChatContext = createContext(null);


// 로그인 여부 확인
export function ChatProvider({ children }) {
  const { user } = useAuth();

  // 로그인하지 않은 경우 WebSocket에 연결하지 않음
  if (!user?.businessId) {
    return (
      <ChatContext.Provider
        value={{
          rooms: [],
          totalUnreadCount: 0,
          status: 'disconnected',
          canSend: false,
          loading: false,
          error: null,
          refreshRooms: async () => {},
          markAsRead: async () => {},
          subscribe: () => () => {},
        }}
      >
        {children}
      </ChatContext.Provider>
    );
  }

  // 로그인한 업체가 변경되면 기존 채팅 상태 초기화
  return (
    <ChatSession key={user.businessId}>
      {children}
    </ChatSession>
  );
}


// 로그인한 사용자의 채팅 관리
function ChatSession({ children }) {

  // 전체 채팅방 목록
  const [rooms, setRooms] = useState([]);

  // 로딩 및 오류 상태
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 실시간 메시지를 전달받을 함수 목록
  const listeners = useRef(new Set());

  // 이전 조회 결과가 최신 데이터를 덮어쓰는 것을 방지
  const requestId = useRef(0);


  // 내 채팅방 목록 조회
  const refreshRooms = useCallback(async () => {
    const currentId = ++requestId.current;

    try {
      const data = await chatRoomApi.list();

      if (currentId !== requestId.current) return;

      setRooms(data);
      setError(null);

    } catch (error) {
      if (currentId !== requestId.current) return;

      setError(error);
      console.error('채팅방 목록 조회 실패', error);

    } finally {
      if (currentId === requestId.current) {
        setLoading(false);
      }
    }
  }, []);


  // 로그인 후 최초 채팅방 목록 조회
  useEffect(() => {
    refreshRooms();

    return () => {
      requestId.current++;
    };
  }, [refreshRooms]);


  // 모든 채팅방의 미확인 메시지 개수 합산
  const totalUnreadCount = rooms.reduce(
    (total, room) => total + (room.unreadCount ?? 0),
    0
  );


  // 실시간 메시지를 받을 함수 등록
  const subscribe = useCallback((listener) => {
    listeners.current.add(listener);

    // 채팅방에서 나가면 등록 해제
    return () => {
      listeners.current.delete(listener);
    };
  }, []);


  // 실시간 메시지 수신
  const handleMessage = useCallback((message) => {

    // 채팅방 목록 및 미확인 메시지 개수 갱신
    refreshRooms();

    // 현재 열려 있는 채팅 화면에 메시지 전달
    listeners.current.forEach(listener => {
      listener(message);
    });

  }, [refreshRooms]);


  // WebSocket 전역 연결
  const { status, canSend } = useChatSocket({
    onMessage: handleMessage,
    onReconnect: refreshRooms,
  });


  // 연결 과정에서 놓친 메시지가 있을 수 있으므로 목록 갱신
  useEffect(() => {
    if (status === 'connected') {
      refreshRooms();
    }
  }, [status, refreshRooms]);


  // 채팅방 메시지 읽음 처리
  const markAsRead = useCallback(async (roomId, messageId) => {
    if (!roomId || !messageId) return;

    try {
      // 백엔드에 마지막으로 읽은 메시지 ID 전달
      await chatRoomApi.markAsRead(roomId, messageId);

      // 읽음 처리 후 미확인 메시지 개수 갱신
      await refreshRooms();

    } catch (error) {
      console.error('채팅 메시지 읽음 처리 실패', error);
      throw error;
    }
  }, [refreshRooms]);


  // 하위 컴포넌트에 채팅 정보 제공
  return (
    <ChatContext.Provider
      value={{
        rooms,
        totalUnreadCount,
        status,
        canSend,
        loading,
        error,
        refreshRooms,
        markAsRead,
        subscribe,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}


// 다른 컴포넌트에서 채팅 정보 사용
export function useChat() {
  const context = useContext(ChatContext);

  if (!context) {
    throw new Error('useChat은 ChatProvider 안에서 사용해야 합니다.');
  }

  return context;
}