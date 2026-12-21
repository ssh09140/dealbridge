import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../../features/auth/hooks/useAuth';
import { ErrorState, LoadingState } from '../ui/Feedback';

export default function ProtectedRoute() {
  const { status, error, restore } = useAuth();
  const location = useLocation();

  // 앱 최초 진입 시 Spring 세션 확인이 끝날 때까지 기다린다.
  if (status === 'loading') {
    return <LoadingState />;
  }

  // 서버 연결 장애를 비로그인으로 오인하지 않고 재시도할 수 있게 한다.
  if (status === 'error') {
    return <ErrorState error={error} retry={restore} />;
  }

  // 비로그인 사용자는 로그인 페이지로 안내하고 원래 URL을 기억한다.
  if (status !== 'authenticated') {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname + location.search }}
        replace
      />
    );
  }

  // 로그인 상태라면 원래 요청한 하위 페이지를 렌더링한다.
  return <Outlet />;
}
