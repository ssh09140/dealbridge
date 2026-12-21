import { apiClient } from '../../../app/apiClient';
import { DEMO_MODE } from '../../../app/config';
import { demoStore } from '../../../mocks/demoStore';
import { queryString } from '../../../shared/lib/query';

export const chatMessageApi = {
  list: (roomId, beforeId) => DEMO_MODE ? demoStore.messages(roomId) : apiClient(`/api/chat/rooms/${roomId}/messages?${queryString({ beforeId })}`),
};
