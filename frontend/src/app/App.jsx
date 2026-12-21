import { Component } from 'react';
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import { ChatProvider } from './ChatProvider';
import { FavoriteProvider } from '../features/favorites/FavoriteContext';
import { ToastProvider } from '../shared/ui/ToastProvider';
import { router } from './router';

class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="empty-state">
          <h1>화면을 불러오지 못했습니다.</h1>
          <p>새로고침 후 다시 시도해 주세요.</p>
          <button
            className="btn btn--primary"
            onClick={() => window.location.reload()}
          >
            새로고침
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>

      {/* 로그인 사용자 정보 관리 */}
      <AuthProvider>

        {/* 실시간 채팅 연결 및 알림 관리 */}
        <ChatProvider>

          {/* 업체 검색·상세·즐겨찾기 목록의 별 상태를 공유 */}
          <FavoriteProvider>

          {/* 알림 메시지 관리 */}
          <ToastProvider>
            <RouterProvider router={router} />
          </ToastProvider>

          </FavoriteProvider>

        </ChatProvider>

      </AuthProvider>

    </ErrorBoundary>
  );
}