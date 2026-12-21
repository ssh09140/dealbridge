import { useState } from 'react';
import { Send, Paperclip } from 'lucide-react';

import Button from '../../../shared/ui/Button';
import AttachmentPreview from './AttachmentPreview';
import { ACCEPT_FILES } from '../utils/attachmentUtils';


export default function MessageInput({
  onSend,
  sending,
  disabled,
  attachments,
}) {

  // 입력한 채팅 메시지
  const [content, setContent] = useState('');

  // ChatPage에서 전달받은 첨부파일 상태 및 기능
  const {
    files,
    fileError,
    fileInputRef,
    totalSize,
    hasFiles,
    removeFile,
    clearFiles,
    openFilePicker,
    handleFileChange,
    handlePaste,
  } = attachments;


  // 메시지 및 첨부파일 전송
  async function submit(event) {

    event.preventDefault();

    // 전송 불가능한 상태 또는 중복 전송 방지
    if (disabled || sending) {
      return;
    }

    // 메시지와 첨부파일이 모두 없는 경우
    if (!content.trim() && !hasFiles) {
      return;
    }

    // 메시지 및 첨부파일 전송
    const success = await onSend(content, files);

    // 전송 성공 시 입력창과 첨부파일 초기화
    if (success) {
      setContent('');
      clearFiles();
    }
  }


  return (
    <div className="message-input-wrapper">

      {/* 전송 전 첨부파일 미리보기 */}
      <AttachmentPreview
        files={files}
        totalSize={totalSize}
        onRemove={removeFile}
        onClear={clearFiles}
        disabled={sending}
      />


      {/* 첨부파일 검증 오류 표시 */}
      {fileError && (
        <p className="attachment-error" role="alert">
          {fileError}
        </p>
      )}


      {/* 메시지 입력 영역 */}
      <form
        className="message-composer"
        onSubmit={submit}
      >

        {/* 실제 파일 선택 input */}
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPT_FILES}
          multiple
          hidden
          disabled={disabled || sending}
          onChange={handleFileChange}
        />


        {/* 파일 첨부 버튼 */}
        <button
          type="button"
          className="message-attachment-button"
          aria-label="파일 첨부"
          title="파일 첨부"
          disabled={disabled || sending}
          onClick={openFilePicker}
        >
          <Paperclip size={22} />
        </button>


        {/* 메시지 입력창 */}
        <input
          type="text"
          aria-label="메시지 입력"
          placeholder={
            disabled
              ? '실시간 채팅 연결 대기 중입니다'
              : '메시지를 입력하세요'
          }
          value={content}
          onChange={event => setContent(event.target.value)}
          onPaste={handlePaste}
          maxLength={2000}
          disabled={disabled || sending}
        />


        {/* 현재 입력한 메시지 글자 수 */}
        <span className="message-count">
          {content.length}/2000
        </span>


        {/* 메시지 전송 버튼 */}
        <Button
          type="submit"
          aria-label="메시지 전송"
          disabled={
            disabled ||
            sending ||
            (!content.trim() && !hasFiles)
          }
          busy={sending}
        >
          <Send size={18} />
        </Button>

      </form>

    </div>
  );
}