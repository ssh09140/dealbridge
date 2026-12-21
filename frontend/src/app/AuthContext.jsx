import { createContext, useCallback, useEffect, useRef, useState } from 'react';
import { authApi, checkLogin } from '../features/auth/api/authApi';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // 사용자 객체는 Spring의 AuthMeResponse: { id, email, businessId }.
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  // 요청 순서가 겹쳐도 과거 응답으로 상태가 덮어써지지 않게 한다.
  const revision = useRef(0);

  /**
   * 앱 시작/새로고침 시 Spring 세션을 조회해 로그인 상태를 복원한다.
   * 'loading' → 'authenticated' 또는 'anonymous'
   */
  const restore = useCallback(async () => {
    const attempt = ++revision.current;

    setStatus('loading');
    setError(null);

    try {
      const currentUser = await checkLogin();

      if (attempt !== revision.current) {
        return;
      }

      setUser(currentUser);
      setStatus(currentUser ? 'authenticated' : 'anonymous');
    } catch (requestError) {
      if (attempt !== revision.current) {
        return;
      }

      setUser(null);
      setError(requestError);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    restore();

    // 다른 보호 API가 401을 반환하면 화면의 로그인 상태도 초기화한다.
    const expire = () => {
      ++revision.current;
      setUser(null);
      setError(null);
      setStatus('anonymous');
    };

    window.addEventListener('auth:unauthorized', expire);

    return () => {
      ++revision.current;
      window.removeEventListener('auth:unauthorized', expire);
    };
  }, [restore]);

  /**
   * 로그인 POST는 세션을 생성하고 204를 반환한다.
   * 따라서 로그인 성공 후 /me로 사용자 정보를 다시 읽어야 한다.
   */
  const login = async credentials => {
    const attempt = ++revision.current;

    await authApi.login(credentials);
    const currentUser = await checkLogin();

    if (attempt !== revision.current) {
      return;
    }

    if (!currentUser) {
      throw new Error('로그인 세션을 확인하지 못했습니다.');
    }

    setUser(currentUser);
    setError(null);
    setStatus('authenticated');
  };

  /** Spring에서 로그아웃 처리한 다음 React의 사용자 상태도 비운다. */
  const logout = async () => {
    await authApi.logout();
    ++revision.current;
    setUser(null);
    setError(null);
    setStatus('anonymous');
  };

  return (
    <AuthContext.Provider
      value={{ user, status, error, login, logout, restore }}
    >
      {children}
    </AuthContext.Provider>
  );
}
