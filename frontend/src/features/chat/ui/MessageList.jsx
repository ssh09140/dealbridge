import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import { EmptyState } from '../../../shared/ui/Feedback';

export default function MessageList({ messages, businessId }) {
  const bottom = useRef(null);
  useEffect(() => { bottom.current?.scrollIntoView({ block: 'nearest' }); }, [messages.length]);
  return <div className="message-list" role="log" aria-label="채팅 메시지" aria-live="polite">
    {!messages.length && <EmptyState title="첫 인사를 건네보세요." description="궁금한 품목이나 거래 조건을 문의해 보세요." />}
    {messages.map((message, index) => <div key={message.id}>
      {(!index || new Date(messages[index - 1].createdAt).toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul' }) !== new Date(message.createdAt).toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul' })) && <div className="message-date">{new Date(message.createdAt).toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul' })}</div>}
      <MessageBubble message={message} mine={Number(message.senderBusinessId) === Number(businessId)} />
    </div>)}<div ref={bottom} />
  </div>;
}
