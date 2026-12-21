import { createBrowserRouter } from 'react-router-dom';
import AppLayout from '../shared/layout/AppLayout';
import MyPageLayout from '../shared/layout/MyPageLayout';
import ProtectedRoute from '../shared/guards/ProtectedRoute';
import HomePage from '../features/search/pages/HomePage';
import BusinessSearchPage from '../features/search/pages/BusinessSearchPage';
import LoginPage from '../features/auth/pages/LoginPage';
import SignupPage from '../features/auth/pages/SignupPage';
import SettingsPage from '../features/auth/pages/SettingsPage';
import BusinessDetailPage from '../features/business/pages/BusinessDetailPage';
import BusinessEditPage from '../features/business/pages/BusinessEditPage';
import MyPage from '../features/business/pages/MyPage';
import MyListingsPage from '../features/listings/pages/MyListingsPage';
import ListingFormPage from '../features/listings/pages/ListingFormPage';
import ChatPage from '../features/chat/pages/ChatPage';
import GuidePage from '../shared/pages/GuidePage';
import FavoritesPage from '../features/favorites/pages/FavoritesPage';
import NotFoundPage from '../shared/pages/NotFoundPage';

export const router = createBrowserRouter([
  {
    element: <AppLayout minimal />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignupPage /> },
    ],
  },
  {
    element: <AppLayout />,
    children: [
      // 검색 목록과 메인 화면은 비로그인 상태에서도 접근 가능하다.
      { index: true, element: <HomePage /> },
      { path: '/businesses', element: <BusinessSearchPage /> },
      { path: '/guide', element: <GuidePage /> },

      // 업체 상세는 URL 직접 입력도 막아야 하므로 ProtectedRoute 안에 둔다.
      {
        element: <ProtectedRoute />,
        children: [
          { path: '/businesses/:id', element: <BusinessDetailPage /> },
          {
            element: <MyPageLayout />,
            children: [
              { path: '/mypage', element: <MyPage /> },
              { path: '/favorites', element: <FavoritesPage /> },
              { path: '/listings/me', element: <MyListingsPage /> },
              { path: '/settings', element: <SettingsPage /> },
            ],
          },
          { path: '/businesses/me/edit', element: <BusinessEditPage /> },
          { path: '/listings/new', element: <ListingFormPage /> },
          { path: '/listings/:id/edit', element: <ListingFormPage /> },
          { path: '/chat', element: <ChatPage /> },
          { path: '/chat/:roomId', element: <ChatPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
