import { useCallback, useEffect, useRef, useState } from 'react';
import { DEMO_MODE } from '../../../app/config';
import { useChat } from '../../../app/ChatProvider';
import { demoStore } from '../../../mocks/demoStore';
import { useResource } from '../../../shared/hooks/useResource';
import { chatMessageApi } from '../api/chatMessageApi';
import { chatAttachmentApi } from '../api/chatAttachmentApi';
import { chatSocketClient } from '../transport/chatSocketClient';
import { mergeMessages } from '../types/chatDtos';
import { validateFiles } from '../utils/attachmentUtils';


export default function useChatRoom(roomId, onSent) {

  // 실시간으로 수신한 메시지
  const [received, setReceived] = useState([]);

  // 메시지 전송 상태
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  // 중복 전송 방지
  const sendingRef = useRef(false);

  // 마지막으로 읽음 처리를 요청한 메시지 ID
  const lastReadId = useRef(0);

  // 전역 채팅 상태 및 기능 가져오기
  const {
    status,
    canSend,
    subscribe,
    markAsRead,
    refreshRooms,
  } = useChat();


  // 기존 채팅 메시지 조회
  const resource = useResource(
    useCallback(() => chatMessageApi.list(roomId), [roomId])
  );


  // DB에서 조회한 메시지와 실시간 수신 메시지 병합
  const messages = mergeMessages(
    resource.data?.content || resource.data || [],
    received
  );


  // 현재 채팅방의 실시간 메시지 수신
  useEffect(() => {

    const unsubscribe = subscribe(message => {

      // 현재 채팅방에 해당하는 메시지만 추가
      if (Number(message.roomId) === Number(roomId)) {
        setReceived(previous => mergeMessages(previous, [message]));
      }

      onSent?.();
    });

    // 채팅방에서 나가면 메시지 수신 함수 등록 해제
    return unsubscribe;

  }, [roomId, subscribe, onSent]);


  // WebSocket 연결 및 재연결 시 메시지 다시 조회
  useEffect(() => {

    if (status === 'connected') {
      resource.reload();
    }

  }, [status, resource.reload]);


  // 현재 채팅방의 가장 최근 메시지 ID
  const latestMessageId = messages[messages.length - 1]?.id;


  // 채팅방 메시지 자동 읽음 처리
  useEffect(() => {

    async function readMessages() {

      // 메시지가 없거나 조회 중이면 종료
      if (!latestMessageId || resource.loading || resource.error) {
        return;
      }

      // 현재 브라우저 탭을 보고 있지 않으면 읽음 처리 보류
      if (document.visibilityState !== 'visible') {
        return;
      }

      // 이미 읽음 처리를 요청한 메시지라면 중복 요청 방지
      if (latestMessageId <= lastReadId.current) {
        return;
      }

      lastReadId.current = latestMessageId;

      try {

        await markAsRead(roomId, latestMessageId);

        onSent?.();

      } catch (error) {

        // 실패 시 다음 읽음 처리에서 재시도할 수 있도록 초기화
        if (lastReadId.current === latestMessageId) {
          lastReadId.current = 0;
        }

        console.error('메시지 읽음 처리 실패', error);
      }
    }

    // 채팅방 입장 또는 새 메시지 수신 시 읽음 처리
    readMessages();

    // 다른 탭에서 돌아왔을 때 읽음 처리
    document.addEventListener('visibilitychange', readMessages);

    return () => {
      document.removeEventListener('visibilitychange', readMessages);
    };

  }, [
    roomId,
    latestMessageId,
    resource.loading,
    resource.error,
    markAsRead,
    onSent,
  ]);


  // 텍스트 및 첨부파일 메시지 전송
  async function send(content = '', files = []) {

    // 중복 전송 방지
    if (sendingRef.current) {
      return false;
    }

    // 메시지 양쪽 공백 제거
    const text = content.trim();

    // 첨부파일 존재 여부
    const hasFiles = files.length > 0;

    // 텍스트와 첨부파일이 모두 없는 경우
    if (!text && !hasFiles) {
      setSendError('메시지를 입력하거나 파일을 첨부해 주세요.');
      return false;
    }

    // 메시지 최대 길이 검증
    if (text.length > 2000) {
      setSendError('메시지는 최대 2,000자까지 입력할 수 있습니다.');
      return false;
    }

    // 전송 시작
    sendingRef.current = true;
    setSending(true);
    setSendError('');

    try {

      // 첨부파일 유효성 재검증
      if (hasFiles) {
        validateFiles(files);
      }


      // 데모 모드
      if (DEMO_MODE) {

        // 데모 모드에서는 실제 파일 저장을 지원하지 않음
        if (hasFiles) {
          throw new Error('데모 모드에서는 파일 첨부를 지원하지 않습니다.');
        }

        const message = await demoStore.sendMessage(roomId, text);

        setReceived(previous => mergeMessages(previous, [message]));

        await refreshRooms();
        onSent?.();

      } else if (hasFiles) {

        // 첨부파일이 있는 경우 REST API로 전송
        const message = await chatAttachmentApi.upload(
          roomId,
          text,
          files
        );

        // 업로드 성공 후 채팅 화면에 메시지 추가
        setReceived(previous => mergeMessages(previous, [message]));

        // 채팅방 목록 갱신
        await refreshRooms();

        onSent?.();

      } else {

        // 일반 텍스트 메시지는 기존 WebSocket으로 전송
        await chatSocketClient.send({
          roomId,
          content: text,
        });
      }

      // 전송 성공
      return true;

    } catch (error) {

      // 전송 실패 시 오류 메시지 표시
      setSendError(
        error.message || '메시지 전송에 실패했습니다.'
      );

      return false;

    } finally {

      // 전송 상태 초기화
      sendingRef.current = false;
      setSending(false);
    }
  }


  // 채팅 화면에서 사용할 데이터 및 함수 반환
  return {
    ...resource,
    messages,
    send,
    sending,
    sendError,
    canSend,
    status,
  };
}