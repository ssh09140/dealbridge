import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import {
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Download,
} from 'lucide-react';

import { chatAttachmentApi } from '../api/chatAttachmentApi';


export default function ImageViewer({
  attachment,
  onClose,
}) {

  // 이미지 확대 배율
  const [zoom, setZoom] = useState(1);

  // 이미지 로딩 실패 여부
  const [imageError, setImageError] = useState(false);

  // 이미지 뷰어 참조
  const dialogRef = useRef(null);

  // 최소 및 최대 확대 배율
  const MIN_ZOOM = 0.5;
  const MAX_ZOOM = 4;
  const ZOOM_STEP = 0.25;


  // 이미지 뷰어 열기 및 닫기 처리
  useEffect(() => {

    if (!attachment) return;

    const dialog = dialogRef.current;

    if (!dialog) return;

    // 이미지 뷰어 열기
    dialog.showModal();

    // 기존 배경 스크롤 상태 저장
    const previousOverflow = document.body.style.overflow;

    // 이미지 확인 중 배경 스크롤 방지
    document.body.style.overflow = 'hidden';

    // 이미지 변경 시 초기화
    setZoom(1);
    setImageError(false);

    // 뷰어 종료 시 기존 상태 복구
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };

  }, [attachment]);


  // 이미지 확대
  function handleZoomIn() {
    setZoom(previous =>
      Math.min(previous + ZOOM_STEP, MAX_ZOOM)
    );
  }


  // 이미지 축소
  function handleZoomOut() {
    setZoom(previous =>
      Math.max(previous - ZOOM_STEP, MIN_ZOOM)
    );
  }


  // 이미지 배율 초기화
  function handleResetZoom() {
    setZoom(1);
  }


  // 이미지 외부 배경 클릭 시 닫기
  function handleBackdropClick(event) {

    if (event.target === event.currentTarget) {
      onClose();
    }
  }


  // 선택한 이미지가 없으면 표시하지 않음
  if (!attachment) {
    return null;
  }


  // 이미지 미리보기 및 다운로드 주소
  const previewUrl = chatAttachmentApi.getPreviewUrl(attachment.id);

  const downloadUrl = chatAttachmentApi.getDownloadUrl(attachment.id);


  return createPortal(

    <dialog
      ref={dialogRef}
      className="image-viewer"
      aria-label="첨부 이미지 미리보기"
      onClick={handleBackdropClick}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >

      {/* 이미지 뷰어 상단 메뉴 */}
      <div className="image-viewer-header">

        {/* 원본 파일명 */}
        <span
          className="image-viewer-title"
          title={attachment.originalName}
        >
          {attachment.originalName}
        </span>


        {/* 이미지 관리 버튼 */}
        <div className="image-viewer-actions">

          {/* 축소 */}
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= MIN_ZOOM}
            title="축소"
            aria-label="이미지 축소"
          >
            <ZoomOut size={22} />
          </button>


          {/* 현재 배율 표시 */}
          <span className="image-viewer-zoom">
            {Math.round(zoom * 100)}%
          </span>


          {/* 확대 */}
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= MAX_ZOOM}
            title="확대"
            aria-label="이미지 확대"
          >
            <ZoomIn size={22} />
          </button>


          {/* 배율 초기화 */}
          <button
            type="button"
            onClick={handleResetZoom}
            title="배율 초기화"
            aria-label="이미지 배율 초기화"
          >
            <RotateCcw size={22} />
          </button>


          {/* 원본 이미지 다운로드 */}
          <a
            href={downloadUrl}
            download={attachment.originalName}
            title="다운로드"
            aria-label="원본 이미지 다운로드"
          >
            <Download size={22} />
          </a>


          {/* 이미지 뷰어 닫기 */}
          <button
            type="button"
            onClick={onClose}
            title="닫기"
            aria-label="이미지 뷰어 닫기"
          >
            <X size={26} />
          </button>

        </div>

      </div>


      {/* 이미지 표시 영역 */}
      <div
        className="image-viewer-body"
        onClick={handleBackdropClick}
      >

        {imageError ? (

          <p className="image-viewer-error">
            이미지를 불러올 수 없습니다.
            원본 파일을 다운로드해 주세요.
          </p>

        ) : (

          <img
            className="image-viewer-image"
            src={previewUrl}
            alt={attachment.originalName}
            style={{
              width: `${zoom * 100}%`,
              height: `${zoom * 100}%`,
              objectFit: 'contain',
            }}
            onError={() => setImageError(true)}
          />

        )}

      </div>

    </dialog>,

    document.body
  );
}