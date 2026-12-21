import { API_BASE_URL } from './config';
import { createHttpClient } from './httpClient';

export const apiClient = createHttpClient({
  baseURL: API_BASE_URL,
  onUnauthorized: () => window.dispatchEvent(new Event('auth:unauthorized')),
});
