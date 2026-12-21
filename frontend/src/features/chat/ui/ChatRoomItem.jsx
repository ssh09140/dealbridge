import { NavLink } from 'react-router-dom';

export default function ChatRoomItem({ room }) {

  // 해당 채팅방의 미확인 메시지 개수
  const unreadCount = room.unreadCount ?? 0;

  return (
    <NavLink
      className="chat-room-item"
      to={`/chat/${room.roomId}`}
    >

      {/* 상대 업체 이미지 */}
      <div className="chat-avatar">
        <img src="/warehouse.svg" alt="" />
      </div>

      {/* 상대 업체명 및 마지막 메시지 */}
      <div className="chat-room-copy">
        <h3>{room.business?.name || '거래처'}</h3>

        <p>
          {room.lastMessage || '새로운 대화를 시작해 보세요.'}
        </p>
      </div>

      {/* 마지막 메시지 날짜 및 미확인 메시지 개수 */}
      <div className="chat-room-meta">

        <time>
          {room.updatedAt?.includes('T')
            ? new Date(room.updatedAt).toLocaleDateString('ko-KR')
            : room.updatedAt}
        </time>

        {/* 미확인 메시지가 있는 채팅방에만 숫자 표시 */}
        {unreadCount > 0 && (
          <span
            className="chat-unread-badge"
            aria-label={`미확인 메시지 ${unreadCount}개`}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}

      </div>

    </NavLink>
  );
}