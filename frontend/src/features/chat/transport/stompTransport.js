import { Client } from '@stomp/stompjs';
import { apiClient } from '../../../app/apiClient';
import { API_BASE_URL } from '../../../app/config';

// connect()에서 만든 연결을 send()에서도 사용할 수 있도록 보관한다.
let activeClient = null;

export const stompTransport = {
  connect({ onMessage, onStatus }) {
    // 로컬에서는 Vite의 /ws-chat 프록시를 통해 Spring Boot에 연결한다.
    // HTTPS로 접속한 경우에는 WebSocket도 암호화된 wss를 사용한다.
    const url = new URL(`${API_BASE_URL}/ws-chat`, window.location.origin);
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';

    const client = new Client({
      brokerURL: url.toString(),
      reconnectDelay: 5000, // 연결이 끊기면 5초 후 다시 시도한다.
    });

    activeClient = client;

    // 최초 연결과 재연결 때마다 현재 로그인 세션의 CSRF 토큰을 가져온다.
    // Spring Security는 STOMP CONNECT 헤더에서 이 토큰을 확인한다.
    client.beforeConnect = async () => {
      onStatus('connecting');

      try {
        const csrf = await apiClient('/api/auth/csrf');
        client.connectHeaders = { [csrf.headerName]: csrf.token };
      } catch (error) {
        // 토큰을 가져오는 동안 화면을 나갔다면 이전 화면의 상태를 건드리지 않는다.
        if (activeClient !== client) return;

        onStatus('error');
        console.error('채팅 연결용 CSRF 토큰을 가져오지 못했습니다.', error);
        await client.deactivate();
      }
    };

    client.onConnect = () => {
      if (activeClient !== client) return;

      // 서버가 내 계정으로 보내는 메시지를 구독한다.
      // 재연결하면 이전 구독은 사라지므로 onConnect 안에서 다시 구독한다.
      client.subscribe('/user/queue/messages', frame => {
        if (activeClient !== client) return;

        // frame.body는 JSON 문자열이다.
        // useChatRoom이 roomId, content 등을 읽을 수 있도록 객체로 변환한다.
        onMessage(JSON.parse(frame.body));
      });

      // 기존 useChatSocket은 'connected'를 받으면 전송 버튼을 활성화한다.
      onStatus('connected');
    };

    client.onStompError = frame => {
      if (activeClient !== client) return;
      onStatus('error');
      console.error('채팅 서버가 요청을 거절했습니다.', frame.headers.message);
    };

    client.onWebSocketClose = () => {
      if (activeClient === client) onStatus('disconnected');
    };

    client.activate();

    // useChatSocket의 useEffect가 화면을 떠날 때 이 함수를 호출한다.
    // 이 연결을 닫으면 해당 연결에 속한 구독과 자동 재연결도 정리된다.
    return () => {
      if (activeClient === client) activeClient = null;
      void client.deactivate();
    };
  },

  async send({ roomId, content }) {
    if (!activeClient?.connected) {
      throw new Error('채팅 서버에 연결된 후 다시 보내주세요.');
    }

    // 기존 chatSocketClient.send()에서 방 번호 변환과 내용 검증을 마쳤다.
    // 발신 업체는 서버가 Principal로 확인하므로 방 번호와 본문만 보낸다.
    activeClient.publish({
      destination: '/app/chat.send',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ roomId, content }),
    });
  },
};