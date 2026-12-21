import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Building2, ChevronDown, Menu, Star, X } from 'lucide-react';
import Logo from './Logo';
import Button from '../ui/Button';
import useAuth from '../../features/auth/hooks/useAuth';
import { useToast } from '../ui/ToastProvider';
import { useChat } from '../../app/ChatProvider';

const links = [
  ['/businesses', '거래처 검색'],
  ['/listings/new', '거래 품목 등록'],
  ['/listings/me', '취급 품목 관리'],
  ['/favorites', '즐겨찾기'],
  ['/chat', '채팅방'],
  ['/guide', '이용 가이드'],
];

export default function Header({ minimal = false }) {

  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  // 전체 채팅방의 미확인 메시지 개수
  const { totalUnreadCount } = useChat();

  async function handleLogout() {
    try {
      await logout();
      navigate('/');
      setOpen(false);
    } catch (error) {
      toast(error.message);
    }
  }

  return (
    <header className="site-header">
      <div className="container header-inner">

        <Logo />

        {!minimal && (
          <>
            {/* 상단 메뉴 */}
            <nav
              className={`main-nav ${open ? 'is-open' : ''}`}
              aria-label="주 메뉴"
            >
              {links.filter(([to]) => to !== '/chat' || user).map(([to, title]) => (
                <NavLink
                  to={to}
                  key={to}
                  onClick={() => setOpen(false)}
                >
                  {title}
                </NavLink>
              ))}
            </nav>

            <div className="header-actions">
              {user ? (
                <>
                  {/* 마이페이지 버튼 */}
                  <Link
                    className="account-link"
                    to="/mypage"
                    aria-label={
                      totalUnreadCount > 0
                        ? `마이페이지, 미확인 메시지 ${totalUnreadCount}개`
                        : '마이페이지'
                    }
                  >
                    <Building2 size={17} />

                    <span>마이페이지</span>

                    {/* 미확인 메시지가 있으면 빨간 점 표시 */}
                    {totalUnreadCount > 0 && (
                      <span
                        className="chat-notification-dot"
                        aria-hidden="true"
                      />
                    )}

                    <ChevronDown size={15} />
                  </Link>

                  <button
                    className="text-button logout-button"
                    onClick={handleLogout}
                  >
                    로그아웃
                  </button>
                </>
              ) : (
                <>
                  <Button to="/login" variant="outline" size="sm">
                    로그인
                  </Button>

                  <Button to="/signup" variant="orange" size="sm">
                    회원가입
                  </Button>
                </>
              )}
            </div>

            {/* 모바일 메뉴 버튼 */}
            <button
              className="icon-button mobile-menu"
              aria-label={open ? '메뉴 닫기' : '메뉴 열기'}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </>
        )}

        {minimal && (
          <Link className="text-link" to="/">
            홈으로
          </Link>
        )}

      </div>
    </header>
  );
}