import { apiClient } from '../../../app/apiClient';
import { DEMO_MODE } from '../../../app/config';
import { demoStore } from '../../../mocks/demoStore';

export const businessApi = {
  detail: id => DEMO_MODE ? demoStore.business(id) : apiClient(`/api/businesses/${id}`),
  contact: id => DEMO_MODE ? demoStore.contact(id) : apiClient(`/api/businesses/${id}/contact`),
  me: () => DEMO_MODE ? demoStore.ownBusiness() : apiClient('/api/businesses/me'),
  update: body => DEMO_MODE ? demoStore.updateBusiness(body) : apiClient('/api/businesses/me', { method: 'PUT', body }),
  // 업체 상세 화면을 열었을 때 버튼의 초기 상태를 가져온다.
  blockStatus: id => apiClient(`/api/businesses/${id}/block`),

  // 차단과 해제는 상대 업체 ID만 있으면 된다.
  block: id => apiClient(`/api/businesses/${id}/block`, { method: 'PUT' }),
  unblock: id => apiClient(`/api/businesses/${id}/block`, { method: 'DELETE' }),

  // 신고할 때만 { reason, detail }을 요청 본문으로 보낸다.
  report: (id, body) => apiClient(`/api/businesses/${id}/reports`, {
    method: 'POST',
    body,
  }),
};
