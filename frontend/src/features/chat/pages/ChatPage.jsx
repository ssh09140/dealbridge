import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, MessagesSquare } from 'lucide-react';

import useAuth from '../../auth/hooks/useAuth';
import { useChat } from '../../../app/ChatProvider';

import { ErrorState, LoadingState, EmptyState } from '../../../shared/ui/Feedback';
import PageHeading from '../../../shared/ui/PageHeading';
import Button from '../../../shared/ui/Button';

import ChatRoomList from '../ui/ChatRoomList';
import MessageList from '../ui/MessageList';
import MessageInput from '../ui/MessageInput';
import AttachmentDropZone from '../ui/AttachmentDropZone';

import useChatRoom from '../hooks/useChatRoom';
import useChatAttachments from '../hooks/useChatAttachments';


// 선택한 채팅방의 대화 화면
function Conversation({ room }) {

  // 현재 로그인한 사용자 정보
  const { user } = useAuth();

  // 현재 채팅방의 메시지 및 전송 기능
  const chat = useChatRoom(room.roomId);

  // 첨부파일 상태 및 관련 기능 관리
  const attachments = useChatAttachments();

  // 채팅 입력 가능 여부
  const disabled = !chat.canSend || chat.loading || !!chat.error;


  return (
    <section
      className="conversation"
      aria-label={`${room.business?.name} 채팅`}
    >

      {/* 채팅방 전체 드래그앤드롭 영역 */}
      <AttachmentDropZone
        isDragging={attachments.isDragging}
        onDragEnter={attachments.handleDragEnter}
        onDragOver={attachments.handleDragOver}
        onDragLeave={attachments.handleDragLeave}
        onDrop={attachments.handleDrop}
        disabled={disabled || chat.sending}
      >

        {/* 채팅방 상단 상대 업체 정보 */}
        <header className="conversation-header">

          <Link
            to="/chat"
            className="icon-button chat-back"
            aria-label="채팅 목록으로"
          >
            <ChevronLeft size={22} />
          </Link>

          <div className="chat-avatar">
            <img src="/warehouse.svg" alt="" />
          </div>

          <div>
            <h2>{room.business?.name || '거래처'}</h2>

            <p className="muted">
              {room.business?.industry} · {room.business?.city}
            </p>
          </div>

          <Link
            className="text-link conversation-business"
            to={`/businesses/${room.counterpartyBusinessId}`}
          >
            업체 보기
          </Link>

        </header>


        {/* 데모 모드 안내 */}
        {chat.status === 'demo' && (
          <p className="chat-notice">
            데모 대화 · 메시지는 이 브라우저에서만 저장됩니다.
            파일 첨부는 지원하지 않습니다.
          </p>
        )}


        {/* 실시간 채팅 연결 오류 안내 */}
        {chat.status === 'unconfigured' && (
          <p className="chat-notice">
            실시간 채팅 연결이 아직 설정되지 않았습니다.
          </p>
        )}


        {/* 채팅 메시지 목록 */}
        {chat.loading ? (
          <LoadingState />
        ) : chat.error ? (
          <ErrorState
            error={chat.error}
            retry={chat.reload}
          />
        ) : (
          <MessageList
            messages={chat.messages}
            businessId={user.businessId}
          />
        )}


        {/* 메시지 전송 오류 */}
        {chat.sendError && (
          <p className="form-error" role="alert">
            {chat.sendError}
          </p>
        )}


        {/* 메시지 입력창 및 첨부파일 기능 */}
        <MessageInput
          onSend={chat.send}
          sending={chat.sending}
          disabled={disabled}
          attachments={attachments}
        />

      </AttachmentDropZone>

    </section>
  );
}


// 채팅방 전체 페이지
export default function ChatPage() {

  // URL에서 현재 채팅방 ID 가져오기
  const { roomId } = useParams();

  // 전역 ChatProvider에서 채팅방 목록 및 상태 가져오기
  const {
    rooms,
    loading,
    error,
    refreshRooms,
  } = useChat();


  // 현재 선택한 채팅방 찾기
  const room = rooms.find(
    room => Number(room.roomId) === Number(roomId)
  );


  // 새로 생성한 채팅방이 기존 목록에 없으면 다시 조회
  const needsRefresh = Boolean(
    roomId && !room && !loading && !error
  );

  useEffect(() => {

    if (needsRefresh) {
      refreshRooms();
    }

  }, [roomId, needsRefresh, refreshRooms]);


  return (
    <div className="container page-section">

      <PageHeading
        eyebrow="BUSINESS MESSAGES"
        title="채팅방"
        description="거래처와 직접 대화하고 새로운 기회를 만들어 보세요."
      />

      {loading ? (

        <LoadingState />

      ) : error ? (

        <ErrorState
          error={error}
          retry={refreshRooms}
        />

      ) : (

        <div
          className={`panel chat-layout ${
            roomId ? 'chat-layout--selected' : ''
          }`}
        >

          {/* 좌측 전체 채팅방 목록 */}
          <aside className="chat-sidebar">

            <div className="chat-sidebar-heading">

              <MessagesSquare size={20} />

              <h2>전체 대화</h2>

              {/* 전체 채팅방 개수 */}
              <span className="count">
                {rooms.length}
              </span>

            </div>

            <ChatRoomList rooms={rooms} />

          </aside>


          {/* 우측 선택한 채팅방 대화 화면 */}
          {room ? (

            <Conversation
              key={room.roomId}
              room={room}
            />

          ) : (

            <div className="conversation-placeholder">

              <EmptyState
                title={
                  roomId
                    ? '채팅방을 찾을 수 없습니다.'
                    : '대화를 선택해 주세요.'
                }
                description="거래처와 나눈 대화를 이곳에서 확인할 수 있어요."
                action={
                  <Button
                    to="/businesses"
                    variant="outline"
                  >
                    거래처 찾아보기
                  </Button>
                }
              />

            </div>

          )}

        </div>
      )}

    </div>
  );
}