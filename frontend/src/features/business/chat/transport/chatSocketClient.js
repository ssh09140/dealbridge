import { Client } from '@stomp/stompjs';
import { apiClient } from '../../../app/apiClient';

/** 실제 STOMP 연결 어댑터 */
let client = null;

const stompTransport = {
  connect({ onMessage, onStatus }) {
    let disposed = false;

    const url = new URL('/ws-chat', window.location.href);
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';

    const connection = new Client({
      brokerURL: url.href,
      reconnectDelay: 5000,
      connectionTimeout: 10000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
    });

    client = connection;

    // 연결 및 재연결 전에 현재 세션의 CSRF 토큰 조회
    connection.beforeConnect = async () => {
      if (disposed) return;

      onStatus('connecting');

      try {
        const csrf = await apiClient('/api/auth/csrf');

        if (disposed) return;

        if (!csrf?.headerName || !csrf?.token) {
          throw new Error('CSRF 토큰 응답이 올바르지 않습니다.');
        }

        connection.connectHeaders = {
          [csrf.headerName]: csrf.token,
        };

      } catch (error) {
        if (disposed) return;

        console.error('채팅 보안 토큰 조회 실패', error);

        onStatus('error');
        void connection.deactivate();
      }
    };

    // STOMP 연결 성공 후 내 메시지 구독
    connection.onConnect = () => {
      if (disposed) return;

      connection.subscribe('/user/queue/messages', frame => {
        if (disposed) return;

        try {
          onMessage(JSON.parse(frame.body));

        } catch (error) {
          console.error('채팅 메시지 처리 실패', error);
        }
      });

      onStatus('connected');
    };

    // STOMP 오류 처리
    connection.onStompError = frame => {
      if (disposed) return;

      console.error('STOMP 오류', frame.headers.message);
      onStatus('error');
    };

    // WebSocket 연결 오류 처리
    connection.onWebSocketError = error => {
      if (disposed) return;

      console.error('WebSocket 연결 오류', error);
      onStatus('error');
    };

    // WebSocket 연결 종료 처리
    connection.onWebSocketClose = () => {
      if (!disposed) onStatus('disconnected');
    };

    // WebSocket 연결 시작
    onStatus('connecting');
    connection.activate();

    // 로그아웃 또는 컴포넌트 해제 시 연결 종료
    return () => {
      disposed = true;

      if (client === connection) client = null;

      void connection.deactivate();
    };
  },

  // 채팅 메시지 전송
  async send({ roomId, content }) {
    if (!client?.connected) {
      throw new Error('실시간 채팅이 연결되지 않았습니다.');
    }

    client.publish({
      destination: '/app/chat.send',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        roomId,
        content,
      }),
    });
  },
};


// 기존 어댑터 등록 구조 유지
let transport = null;

export function configureChatTransport(adapter) {
  transport = adapter;
}

// 실제 STOMP 연결 어댑터 등록
configureChatTransport(stompTransport);


// 기존 채팅 클라이언트
export const chatSocketClient = {
  connect(handlers) {
    if (!transport) {
      handlers.onStatus('unconfigured');
      return () => {};
    }

    return transport.connect(handlers);
  },

  async send({ roomId, content }) {
    if (!transport) {
      throw new Error('실시간 채팅 연결이 아직 설정되지 않았습니다.');
    }

    if (!content.trim() || content.length > 2000) {
      throw new Error('메시지는 1~2,000자로 입력해 주세요.');
    }

    return transport.send({
      roomId: Number(roomId),
      content: content.trim(),
    });
  },
};
