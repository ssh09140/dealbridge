import { UploadCloud } from 'lucide-react';

import {
  MAX_FILE_COUNT,
  MAX_TOTAL_SIZE,
  formatFileSize,
} from '../utils/attachmentUtils';


export default function AttachmentDropZone({
  children,
  isDragging,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  disabled = false,
}) {

  // 파일 첨부가 제한된 상태에서는 브라우저의 기본 동작만 방지
  function preventDrop(event) {
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div
      className={`attachment-drop-zone ${
        isDragging && !disabled ? 'is-dragging' : ''
      }`}
      onDragEnter={disabled ? preventDrop : onDragEnter}
      onDragOver={disabled ? preventDrop : onDragOver}
      onDragLeave={disabled ? preventDrop : onDragLeave}
      onDrop={disabled ? preventDrop : onDrop}
    >

      {/* 기존 채팅방 화면 */}
      {children}

      {/* 파일을 드래그하는 동안에만 표시 */}
      {isDragging && !disabled && (
        <div className="attachment-drop-overlay">

          <div className="attachment-drop-content">

            {/* 파일 업로드 아이콘 */}
            <div className="attachment-drop-icon">
              <UploadCloud size={48} strokeWidth={1.5} />
            </div>

            {/* 안내 문구 */}
            <h3>여기에 파일을 놓아주세요</h3>

            <p>
              사진, 동영상, 문서 파일 등을 첨부할 수 있습니다.
            </p>

            {/* 첨부파일 제한 안내 */}
            <span className="attachment-drop-limit">
              최대 {MAX_FILE_COUNT}개 · 전체 {formatFileSize(MAX_TOTAL_SIZE)} 이하
            </span>

          </div>

        </div>
      )}

    </div>
  );
}