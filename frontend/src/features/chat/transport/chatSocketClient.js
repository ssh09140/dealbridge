/**
 * A 담당자가 실제 STOMP 클라이언트를 연결하는 경계입니다.
 * connect({ onMessage, onStatus }) -> cleanup
 * send({ roomId, content }) -> Promise<void>
 * 서버: /ws-chat, SEND /app/chat.send, SUB /user/queue/messages
 * senderBusinessId는 서버 Principal에서 결정하므로 전송하지 않습니다.
 */
let transport = null;
export function configureChatTransport(adapter) { transport = adapter; }
export const chatSocketClient = {
  connect(handlers) {
    if (!transport) { handlers.onStatus('unconfigured'); return () => {}; }
    return transport.connect(handlers);
  },
  async send({ roomId, content }) {
    if (!transport) throw new Error('실시간 채팅 연결이 아직 설정되지 않았습니다.');
    if (!content.trim() || content.length > 2000) throw new Error('메시지는 1~2,000자로 입력해 주세요.');
    return transport.send({ roomId: Number(roomId), content: content.trim() });
  },
};
