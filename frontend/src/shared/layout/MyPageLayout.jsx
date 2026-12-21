import { Building2, House, MessageSquare, Package, Settings, Star } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useChat } from '../../app/ChatProvider';

export default function MyPageLayout() {

  // 전체 채팅방의 미확인 메시지 개수
  const { totalUnreadCount } = useChat();

  return (
    <div className="container workspace-layout">

      {/* 마이페이지 좌측 메뉴 */}
      <aside className="account-sidebar">

        <h2>
          <Building2 size={22} />
          마이페이지
        </h2>

        <nav aria-label="마이페이지 메뉴">

          <NavLink to="/mypage" end>
            <House size={19} />
            내 정보
          </NavLink>

          <NavLink to="/listings/me">
            <Package size={19} />
            등록한 품목
          </NavLink>

          {/* 로그인 사용자의 즐겨찾기 업체 목록 */}
          <NavLink to="/favorites">
            <Star size={19} />
            즐겨찾기
          </NavLink>

          <NavLink to="/chat">
            <MessageSquare size={19} />
            채팅방

            {/* 미확인 메시지가 있으면 개수 표시 */}
            {totalUnreadCount > 0 && (
              <span
                className="chat-unread-badge"
                aria-label={`미확인 메시지 ${totalUnreadCount}개`}
              >
                {totalUnreadCount > 99 ? '99+' : totalUnreadCount}
              </span>
            )}
          </NavLink>

          <NavLink to="/settings">
            <Settings size={19} />
            계정 설정
          </NavLink>

        </nav>

        <div className="sidebar-note">
          <span className="eyebrow">DEALBRIDGE</span>
          <p>
            새로운 거래의 시작,<br />
            좋은 파트너와 함께.
          </p>
        </div>

      </aside>

      {/* 선택한 메뉴의 화면 표시 */}
      <div className="workspace-content">
        <Outlet />
      </div>

    </div>
  );
}