// 1MB를 Byte 단위로 변환
const MB = 1024 * 1024;

// 최대 첨부파일 개수
export const MAX_FILE_COUNT = 5;

// 전체 첨부파일 최대 용량
export const MAX_TOTAL_SIZE = 100 * MB;


// 파일 종류별 허용 확장자
export const IMAGE_EXTENSIONS = [
  'jpg', 'jpeg', 'png', 'gif', 'webp',
];

export const VIDEO_EXTENSIONS = [
  'mp4', 'mov', 'webm',
];

export const DOCUMENT_EXTENSIONS = [
  'pdf', 'txt', 'csv',
  'hwp', 'hwpx',
  'doc', 'docx',
  'xls', 'xlsx',
  'ppt', 'pptx',
];

export const CAD_EXTENSIONS = [
  'dwg', 'dxf',
];

export const ARCHIVE_EXTENSIONS = [
  'zip',
];


// 전체 허용 확장자 목록
export const ALLOWED_EXTENSIONS = [
  ...IMAGE_EXTENSIONS,
  ...VIDEO_EXTENSIONS,
  ...DOCUMENT_EXTENSIONS,
  ...CAD_EXTENSIONS,
  ...ARCHIVE_EXTENSIONS,
];


// 파일 선택창에서 허용할 확장자 설정
export const ACCEPT_FILES = ALLOWED_EXTENSIONS
  .map(extension => `.${extension}`)
  .join(',');


// 파일명에서 확장자 추출
export function getFileExtension(fileName) {
  if (!fileName) return '';

  const index = fileName.lastIndexOf('.');

  if (index <= 0) return '';

  return fileName.slice(index + 1).toLowerCase();
}


// 이미지 파일 여부 확인
export function isImageFile(fileName) {
  return IMAGE_EXTENSIONS.includes(getFileExtension(fileName));
}


// 동영상 파일 여부 확인
export function isVideoFile(fileName) {
  return VIDEO_EXTENSIONS.includes(getFileExtension(fileName));
}


// PDF 파일 여부 확인
export function isPdfFile(fileName) {
  return getFileExtension(fileName) === 'pdf';
}


// CAD 도면 파일 여부 확인
export function isCadFile(fileName) {
  return CAD_EXTENSIONS.includes(getFileExtension(fileName));
}


// 파일 종류별 최대 용량 반환
export function getMaxFileSize(fileName) {
  const extension = getFileExtension(fileName);

  // 이미지 최대 10MB
  if (IMAGE_EXTENSIONS.includes(extension)) {
    return 10 * MB;
  }

  // 동영상, 도면, 압축파일 최대 100MB
  if (
    VIDEO_EXTENSIONS.includes(extension) ||
    CAD_EXTENSIONS.includes(extension) ||
    ARCHIVE_EXTENSIONS.includes(extension)
  ) {
    return 100 * MB;
  }

  // 일반 문서 최대 30MB
  return 30 * MB;
}


// 파일 크기를 사용자가 읽기 쉬운 단위로 변환
export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) {
    return '0 B';
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < MB) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / MB).toFixed(1)} MB`;
}


// 개별 파일 유효성 검증
export function validateFile(file) {

  // 빈 파일 검증
  if (!file || file.size === 0) {
    throw new Error('빈 파일은 첨부할 수 없습니다.');
  }

  // 파일명 길이 검증
  if (file.name.length > 255) {
    throw new Error('파일명은 255자 이하로 입력해 주세요.');
  }

  const extension = getFileExtension(file.name);

  // 허용 확장자 검증
  if (!ALLOWED_EXTENSIONS.includes(extension)) {
    throw new Error(`${file.name}은 지원하지 않는 파일 형식입니다.`);
  }

  // 개별 파일 용량 검증
  const maxSize = getMaxFileSize(file.name);

  if (file.size > maxSize) {
    throw new Error(
      `${file.name}은 최대 ${formatFileSize(maxSize)}까지 첨부할 수 있습니다.`
    );
  }
}


// 동일 파일 중복 첨부 여부 판단용 키
export function getFileKey(file) {
  return `${file.name}-${file.size}-${file.lastModified}`;
}


// 전체 첨부파일 유효성 검증
export function validateFiles(files) {

  // 첨부파일 개수 검증
  if (files.length > MAX_FILE_COUNT) {
    throw new Error(
      `파일은 최대 ${MAX_FILE_COUNT}개까지 첨부할 수 있습니다.`
    );
  }

  let totalSize = 0;

  const fileKeys = new Set();

  for (const file of files) {

    // 개별 파일 검증
    validateFile(file);

    // 중복 파일 검증
    const key = getFileKey(file);

    if (fileKeys.has(key)) {
      throw new Error(`${file.name}은 이미 첨부된 파일입니다.`);
    }

    fileKeys.add(key);

    // 전체 파일 용량 합산
    totalSize += file.size;
  }

  // 전체 첨부파일 용량 검증
  if (totalSize > MAX_TOTAL_SIZE) {
    throw new Error('전체 첨부파일 용량은 100MB를 초과할 수 없습니다.');
  }
}