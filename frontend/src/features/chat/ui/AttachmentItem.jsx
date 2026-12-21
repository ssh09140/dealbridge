import { useState } from 'react';

import {
  Download,
  File,
  FileText,
  FileSpreadsheet,
  FileArchive,
  FileVideo,
  DraftingCompass,
  ExternalLink,
} from 'lucide-react';

import { chatAttachmentApi } from '../api/chatAttachmentApi';

import {
  formatFileSize,
  getFileExtension,
  isImageFile,
  isVideoFile,
  isPdfFile,
  isCadFile,
} from '../utils/attachmentUtils';


// 첨부파일 종류에 따라 아이콘 표시
function FileIcon({ fileName }) {

  const extension = getFileExtension(fileName);

  // 동영상
  if (isVideoFile(fileName)) {
    return <FileVideo size={28} />;
  }

  // CAD 도면
  if (isCadFile(fileName)) {
    return <DraftingCompass size={28} />;
  }

  // 엑셀 및 CSV
  if (['xls', 'xlsx', 'csv'].includes(extension)) {
    return <FileSpreadsheet size={28} />;
  }

  // 압축파일
  if (extension === 'zip') {
    return <FileArchive size={28} />;
  }

  // 일반 문서
  if ([
    'pdf', 'hwp', 'hwpx', 'doc',
    'docx', 'ppt', 'pptx', 'txt',
  ].includes(extension)) {
    return <FileText size={28} />;
  }

  return <File size={28} />;
}


// 전송된 첨부파일 표시
export default function AttachmentItem({
  attachment,
  onOpenImage,
}) {

  // 이미지 및 동영상 미리보기 실패 여부
  const [previewError, setPreviewError] = useState(false);

  // 첨부파일 정보
  const {
    id,
    originalName,
    fileSize,
  } = attachment;

  // 다운로드 및 미리보기 주소
  const downloadUrl = chatAttachmentApi.getDownloadUrl(id);
  const previewUrl = chatAttachmentApi.getPreviewUrl(id);

  // 파일 종류 확인
  const isImage = isImageFile(originalName);
  const isVideo = isVideoFile(originalName);
  const isPdf = isPdfFile(originalName);


  return (
    <div className="chat-attachment-item">

      {/* 이미지 미리보기 */}
      {isImage && !previewError && (
        <button
          type="button"
          className="chat-attachment-image-button"
          onClick={() => onOpenImage(attachment)}
          aria-label={`${originalName} 이미지 확대`}
        >
          <img
            className="chat-attachment-image"
            src={previewUrl}
            alt={originalName}
            loading="lazy"
            onError={() => setPreviewError(true)}
          />
        </button>
      )}


      {/* 동영상 재생 */}
      {isVideo && !previewError && (
        <video
          className="chat-attachment-video"
          src={previewUrl}
          controls
          playsInline
          preload="metadata"
          onError={() => setPreviewError(true)}
        >
          동영상 재생을 지원하지 않는 브라우저입니다.
        </video>
      )}


      {/* 미리보기 실패 안내 */}
      {previewError && (
        <p className="chat-attachment-error">
          미리보기를 불러올 수 없습니다.
          파일을 다운로드해 주세요.
        </p>
      )}


      {/* 첨부파일 정보 */}
      <div className="chat-attachment-info">

        {/* 문서 및 일반 파일 아이콘 */}
        {!isImage && !isVideo && (
          <div className="chat-attachment-icon">
            <FileIcon fileName={originalName} />
          </div>
        )}

        {/* 파일명 및 용량 */}
        <div className="chat-attachment-details">

          <span
            className="chat-attachment-name"
            title={originalName}
          >
            {originalName}
          </span>

          <span className="chat-attachment-size">
            {formatFileSize(fileSize)}
          </span>

        </div>


        {/* 미리보기 및 다운로드 버튼 */}
        <div className="chat-attachment-actions">

          {/* PDF는 새 창에서 미리보기 */}
          {isPdf && (
            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="chat-attachment-preview-button"
              title="PDF 미리보기"
              aria-label={`${originalName} 미리보기`}
            >
              <ExternalLink size={18} />
            </a>
          )}

          {/* 파일 다운로드 */}
          <a
            href={downloadUrl}
            download={originalName}
            className="chat-attachment-download"
            title="다운로드"
            aria-label={`${originalName} 다운로드`}
          >
            <Download size={18} />
          </a>

        </div>

      </div>

    </div>
  );
}