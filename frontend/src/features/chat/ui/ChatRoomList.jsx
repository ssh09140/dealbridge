import ChatRoomItem from './ChatRoomItem';
import { EmptyState } from '../../../shared/ui/Feedback';

export default function ChatRoomList({ rooms }) {
  return <nav className="chat-room-list" aria-label="채팅방 목록">{rooms.length ? rooms.map(room => <ChatRoomItem room={room} key={room.roomId} />) : <EmptyState title="아직 대화가 없습니다." description="거래처 상세에서 채팅을 시작해 보세요." />}</nav>;
}
