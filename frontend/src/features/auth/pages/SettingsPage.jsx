import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import PageHeading from '../../../shared/ui/PageHeading';
import Button from '../../../shared/ui/Button';
import { DEMO_MODE } from '../../../app/config';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function leave() {
    setBusy(true);
    try { await logout(); navigate('/'); } catch (error) { setError(error.message); } finally { setBusy(false); }
  }
  return <><PageHeading title="계정 설정" description="로그인 계정 정보를 확인하세요." /><section className="panel settings-panel"><h2>로그인 정보</h2><dl className="info-list"><div><dt>이메일</dt><dd>{user.email}</dd></div><div><dt>계정 유형</dt><dd>{DEMO_MODE ? '화면 확인용 데모 계정' : '기업 회원'}</dd></div></dl>{error && <p className="form-error" role="alert">{error}</p>}<Button variant="outline" busy={busy} onClick={leave}>로그아웃</Button></section></>;
}
