// 실제 Spring 연결을 기본값으로 사용한다. 데모는 VITE_DEMO_MODE=true일 때만 켠다.
export const DEMO_MODE = import.meta.env.DEV && import.meta.env.VITE_DEMO_MODE === 'true';
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
