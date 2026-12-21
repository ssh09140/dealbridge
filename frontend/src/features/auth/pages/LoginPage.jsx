import { Link } from 'react-router-dom';
import LoginForm from '../components/LoginForm';

export default function LoginPage() {
  return <section className="auth-card"><div className="auth-heading"><p className="eyebrow">WELCOME BACK</p><h1>로그인</h1><p>계정으로 딜브릿지 서비스를 이용하세요.</p></div><LoginForm /><p className="auth-switch">아직 계정이 없으신가요? <Link to="/signup">회원가입</Link></p></section>;
}
