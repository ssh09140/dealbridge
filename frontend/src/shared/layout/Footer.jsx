import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  return <footer className="site-footer"><div className="container footer-inner">
    <div><Logo /><p>기업과 기업 사이, 더 나은 거래의 시작.</p></div>
    <div className="footer-right"><Link to="/guide">이용 가이드</Link><span>© {new Date().getFullYear()} DealBridge</span></div>
  </div></footer>;
}
