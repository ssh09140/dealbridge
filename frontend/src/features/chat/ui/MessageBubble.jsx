import { useState } from 'react';

import AttachmentItem from './AttachmentItem';
import ImageViewer from './ImageViewer';


export default function MessageBubble({ message, mine }) {

  // 확대해서 볼 이미지 정보
  const [selectedImage, setSelectedImage] = useState(null);

  // 해당 메시지에 첨부된 파일 목록
  const attachments = message.attachments ?? [];

  // 첨부파일 존재 여부
  const hasAttachments = attachments.length > 0;


  return (
    <>
      <div
        className={`message-row ${
          mine ? 'message-row--mine' : ''
        }`}
      >

        {/* 상대 업체 프로필 이미지 */}
        {!mine && (
          <div className="chat-avatar">
            <img src="/warehouse.svg" alt="" />
          </div>
        )}


        {/* 메시지 말풍선 */}
        <div
          className={`message-bubble ${
            hasAttachments ? 'message-bubble--attachment' : ''
          }`}
        >

          {/* 텍스트가 존재하는 경우에만 표시 */}
          {message.content && (
            <p className="message-text">
              {message.content}
            </p>
          )}


          {/* 첨부파일 목록 */}
          {hasAttachments && (
            <div className="message-attachments">

              {attachments.map(attachment => (
                <AttachmentItem
                  key={attachment.id}
                  attachment={attachment}
                  onOpenImage={setSelectedImage}
                />
              ))}

            </div>
          )}

        </div>


        {/* 메시지 전송 시간 */}
        <time dateTime={message.createdAt}>
          {new Date(message.createdAt).toLocaleTimeString('ko-KR', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
            timeZone: 'Asia/Seoul',
          })}
        </time>

      </div>


      {/* 이미지 클릭 시 확대 화면 표시 */}
      {selectedImage && (
        <ImageViewer
          attachment={selectedImage}
          onClose={() => setSelectedImage(null)}
        />
      )}

    </>
  );
}