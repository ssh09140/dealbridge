import { apiClient } from '../../../app/apiClient';
import { API_BASE_URL, DEMO_MODE } from '../../../app/config';
import { ApiError } from '../../../app/httpClient';
import { demoStore } from '../../../mocks/demoStore';

/**
 * 현재 로그인한 사용자 정보를 서버에서 확인한다.
 *
 * 로그인 성공: { id, email, businessId } 반환
 * 비로그인(401): null 반환
 * 서버 오류 / 네트워크 오류: 예외를 그대로 전달
 *
 * Principal은 React에서 보내지 않는다.
 * Spring Security가 세션 쿠키로 사용자를 찾아 Controller에 주입한다.
 */
export async function checkLogin() {
  if (DEMO_MODE) {
    return demoStore.me();
  }

  const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
    },
  });

  // Spring Security는 비로그인 상태에서 /me 요청에 401을 반환한다.
  if (response.status === 401) {
    return null;
  }

  // response 자체는 실패 응답에서도 존재하므로 !response로 검사하면 안 된다.
  if (!response.ok) {
    throw new ApiError('로그인 상태를 확인하지 못했습니다.', response.status);
  }

  // 실제 AuthMeResponse는 id, email, businessId를 포함한다.
  const data = await response.json();
  return data;
}

export const authApi = {
  me: checkLogin,

  // 로그인 성공 시 Spring은 세션을 저장하고 204(No Content)를 응답한다.
  login: credentials =>
    DEMO_MODE
      ? demoStore.login(credentials)
      : apiClient('/api/auth/login', {
          method: 'POST',
          body: credentials,
        }),

  signup: request =>
    DEMO_MODE
      ? demoStore.signup(request)
      : apiClient('/api/auth/signup', {
          method: 'POST',
          body: request,
        }),

  // 로그아웃은 Spring Security에서 세션을 무효화한다.
  logout: () =>
    DEMO_MODE
      ? demoStore.logout()
      : apiClient('/api/auth/logout', {
          method: 'POST',
        }),
};
