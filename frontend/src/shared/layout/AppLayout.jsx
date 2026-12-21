import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { DEMO_MODE } from '../../app/config';

export default function AppLayout({ minimal = false }) {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">본문 바로가기</a>
    {DEMO_MODE && <div className="demo-banner">디자인 미리보기 · 예시 데이터로 동작합니다</div>}
    <Header minimal={minimal} />
    <main id="main-content" className={minimal ? 'auth-main' : 'site-main'}><Outlet /></main>
    <Footer />
  </div>;
}
