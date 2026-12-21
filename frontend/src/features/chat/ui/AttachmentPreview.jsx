import { useEffect, useState } from 'react';

import {
  X,
  File,
  FileText,
  FileSpreadsheet,
  FileArchive,
  FileVideo,
  DraftingCompass,
} from 'lucide-react';

import {
  MAX_FILE_COUNT,
  MAX_TOTAL_SIZE,
  formatFileSize,
  getFileExtension,
  getFileKey,
  isImageFile,
  isVideoFile,
  isCadFile,
} from '../utils/attachmentUtils';


// 파일 확장자에 따라 아이콘 반환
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

  // 기타 파일
  return <File size={28} />;
}


// 개별 첨부파일 미리보기
function PreviewItem({ file, onRemove, disabled }) {

  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {

    // 이미지 파일만 임시 미리보기 주소 생성
    if (!isImageFile(file.name)) {
      return;
    }

    const url = URL.createObjectURL(file);

    setPreviewUrl(url);

    // 파일 삭제 또는 컴포넌트 종료 시 메모리 해제
    return () => {
      URL.revokeObjectURL(url);
    };

  }, [file]);


  return (
    <div className="attachment-preview-item">

      {/* 이미지 미리보기 또는 파일 아이콘 */}
      <div className="attachment-preview-thumbnail">

        {previewUrl ? (
          <img
            src={previewUrl}
            alt={file.name}
          />
        ) : (
          <FileIcon fileName={file.name} />
        )}

      </div>

      {/* 파일명 및 용량 */}
      <div className="attachment-preview-info">

        <span
          className="attachment-preview-name"
          title={file.name}
        >
          {file.name}
        </span>

        <span className="attachment-preview-size">
          {formatFileSize(file.size)}
        </span>

      </div>

      {/* 개별 파일 삭제 버튼 */}
      <button
        type="button"
        className="attachment-preview-remove"
        aria-label={`${file.name} 삭제`}
        disabled={disabled}
        onClick={() => onRemove(file)}
      >
        <X size={14} />
      </button>

    </div>
  );
}


// 전체 첨부파일 미리보기 영역
export default function AttachmentPreview({
  files,
  totalSize,
  onRemove,
  onClear,
  disabled = false,
}) {

  // 첨부파일이 없으면 화면에 표시하지 않음
  if (!files || files.length === 0) {
    return null;
  }

  return (
    <div className="attachment-preview">

      {/* 첨부파일 개수 및 전체 용량 */}
      <div className="attachment-preview-header">

        <div className="attachment-preview-summary">

          <strong>
            첨부파일 {files.length}/{MAX_FILE_COUNT}
          </strong>

          <span>
            {formatFileSize(totalSize)}
            {' / '}
            {formatFileSize(MAX_TOTAL_SIZE)}
          </span>

        </div>

        {/* 전체 파일 삭제 */}
        <button
          type="button"
          className="attachment-preview-clear"
          onClick={onClear}
          disabled={disabled}
        >
          전체 삭제
        </button>

      </div>

      {/* 선택한 첨부파일 목록 */}
      <div className="attachment-preview-list">

        {files.map(file => (
          <PreviewItem
            key={getFileKey(file)}
            file={file}
            onRemove={onRemove}
            disabled={disabled}
          />
        ))}

      </div>

    </div>
  );
}