import { useCallback, useRef, useState } from 'react';

import {
  validateFiles,
  getFileKey,
  MAX_FILE_COUNT,
} from '../utils/attachmentUtils';


export default function useChatAttachments() {

  // 현재 첨부한 파일 목록
  const [files, setFiles] = useState([]);

  // 파일 첨부 오류 메시지
  const [fileError, setFileError] = useState('');

  // 드래그앤드롭 활성화 상태
  const [isDragging, setIsDragging] = useState(false);

  // 파일 선택 input 참조
  const fileInputRef = useRef(null);

  // 드래그 영역 진입 횟수 관리
  const dragCounter = useRef(0);


  // 첨부파일 추가
  const addFiles = useCallback((newFiles) => {

    if (!newFiles || newFiles.length === 0) {
      return;
    }

    try {

      // 기존 첨부파일과 새로 선택한 파일 합치기
      const combinedFiles = [
        ...files,
        ...Array.from(newFiles),
      ];

      // 파일 개수, 확장자, 용량, 중복 검증
      validateFiles(combinedFiles);

      // 검증을 통과한 파일 목록 저장
      setFiles(combinedFiles);

      // 기존 오류 메시지 초기화
      setFileError('');

    } catch (error) {
      setFileError(error.message);
    }

  }, [files]);


  // 개별 첨부파일 삭제
  const removeFile = useCallback((file) => {

    setFiles(previous =>
      previous.filter(item => getFileKey(item) !== getFileKey(file))
    );

    setFileError('');

  }, []);


  // 전체 첨부파일 삭제
  const clearFiles = useCallback(() => {

    setFiles([]);
    setFileError('');
    setIsDragging(false);

    dragCounter.current = 0;

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

  }, []);


  // 첨부 버튼 클릭 시 파일 선택창 열기
  const openFilePicker = useCallback(() => {

    if (files.length >= MAX_FILE_COUNT) {
      setFileError(`파일은 최대 ${MAX_FILE_COUNT}개까지 첨부할 수 있습니다.`);
      return;
    }

    fileInputRef.current?.click();

  }, [files.length]);


  // 파일 선택창에서 파일을 선택했을 때
  const handleFileChange = useCallback((event) => {

    const selectedFiles = event.target.files;

    addFiles(selectedFiles);

    // 같은 파일을 다시 선택할 수 있도록 초기화
    event.target.value = '';

  }, [addFiles]);


  // 파일이 드래그 영역에 들어왔을 때
  const handleDragEnter = useCallback((event) => {

    event.preventDefault();
    event.stopPropagation();

    if (!event.dataTransfer.types.includes('Files')) {
      return;
    }

    dragCounter.current += 1;
    setIsDragging(true);

  }, []);


  // 파일이 드래그 영역 위에 있을 때
  const handleDragOver = useCallback((event) => {

    event.preventDefault();
    event.stopPropagation();

    if (event.dataTransfer.types.includes('Files')) {
      event.dataTransfer.dropEffect = 'copy';
    }

  }, []);


  // 파일이 드래그 영역을 벗어났을 때
  const handleDragLeave = useCallback((event) => {

    event.preventDefault();
    event.stopPropagation();

    dragCounter.current = Math.max(0, dragCounter.current - 1);

    if (dragCounter.current === 0) {
      setIsDragging(false);
    }

  }, []);


  // 파일을 채팅방에 드롭했을 때
  const handleDrop = useCallback((event) => {

    event.preventDefault();
    event.stopPropagation();

    dragCounter.current = 0;
    setIsDragging(false);

    const droppedFiles = event.dataTransfer.files;

    // 드롭한 파일을 첨부 목록에 추가
    addFiles(droppedFiles);

  }, [addFiles]);


  // Ctrl + V로 클립보드 이미지 붙여넣기
  const handlePaste = useCallback((event) => {

    const clipboardItems = Array.from(
      event.clipboardData?.items ?? []
    );

    // 클립보드에서 이미지 파일만 추출
    const images = clipboardItems
      .filter(item =>
        item.kind === 'file' &&
        item.type.startsWith('image/')
      )
      .map(item => item.getAsFile())
      .filter(Boolean);

    // 이미지가 없으면 일반 텍스트 붙여넣기 허용
    if (images.length === 0) {
      return;
    }

    event.preventDefault();

    // 추출한 이미지 첨부
    addFiles(images);

  }, [addFiles]);


  // 현재 첨부한 전체 파일 용량 계산
  const totalSize = files.reduce(
    (total, file) => total + file.size,
    0
  );


  // 첨부파일 존재 여부
  const hasFiles = files.length > 0;


  // 다른 컴포넌트에서 사용할 상태 및 함수 반환
  return {
    files,
    fileError,
    isDragging,
    fileInputRef,
    totalSize,
    hasFiles,

    addFiles,
    removeFile,
    clearFiles,
    openFilePicker,
    handleFileChange,

    handleDragEnter,
    handleDragOver,
    handleDragLeave,
    handleDrop,

    handlePaste,
  };
}