import { apiClient } from '../../../app/apiClient';
import { API_BASE_URL } from '../../../app/config';

export const chatAttachmentApi = {

  // 첨부파일 및 채팅 메시지 전송
  async upload(roomId, content, files) {

    // 첨부파일 존재 여부 확인
    if (!files || files.length === 0) {
      throw new Error('첨부할 파일을 선택해 주세요.');
    }

    // 파일과 텍스트를 함께 전송하기 위한 FormData 생성
    const formData = new FormData();

    // 메시지 내용이 있는 경우에만 추가
    if (content && content.trim()) {
      formData.append('content', content.trim());
    }

    // 여러 첨부파일을 동일한 files 키에 추가
    for (const file of files) {
      formData.append('files', file);
    }

    // 백엔드에 첨부파일 전송
    return apiClient(`/api/chat/rooms/${roomId}/attachments`, {
      method: 'POST',
      body: formData,
    });
  },


  // 첨부파일 다운로드 주소 생성
  getDownloadUrl(attachmentId) {
    return `${API_BASE_URL}/api/chat/attachments/${attachmentId}`;
  },


  // 이미지, 동영상, PDF 미리보기 주소 생성
  getPreviewUrl(attachmentId) {
    return `${API_BASE_URL}/api/chat/attachments/${attachmentId}/preview`;
  },

};