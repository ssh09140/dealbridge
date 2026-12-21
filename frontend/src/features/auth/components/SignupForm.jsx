import { useState } from 'react';
import { Check } from 'lucide-react';
import Field, { PasswordField } from '../../../shared/ui/Field';
import Button from '../../../shared/ui/Button';
import BusinessSignupFields from '../../business/components/BusinessSignupFields';
import { authApi } from '../api/authApi';
import { DEMO_MODE } from '../../../app/config';

export default function SignupForm() {
  const [step, setStep] = useState(0);
  const [account, setAccount] = useState({ email: '', password: '', confirm: '' });
  const [business, setBusiness] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const bind = name => ({ value: account[name], onChange: event => setAccount({ ...account, [name]: event.target.value }) });
  async function submit(event) {
    event.preventDefault(); setError('');
    if (step === 0) {
      if (account.password !== account.confirm) { setError('비밀번호가 일치하지 않습니다.'); return; }
      setStep(1); return;
    }
    setBusy(true);
    try {
      await authApi.signup({ email: account.email, password: account.password, business });
      setAccount({ email: '', password: '', confirm: '' });
      setStep(2);
    } catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }
  return <><ol className="signup-steps">{['계정 정보', '업체 정보', '가입 완료'].map((title, index) => <li key={title} className={index <= step ? 'active' : ''} aria-current={index === step ? 'step' : undefined}><span>{index < step ? <Check size={14} /> : index + 1}</span>{title}</li>)}</ol>
    {step === 2 ? <div className="signup-complete"><div className="success-icon"><Check size={32} /></div><h2>{DEMO_MODE ? '가입 화면 확인을 완료했어요.' : '회원가입이 완료되었어요.'}</h2><p className="muted">{DEMO_MODE ? '데모에서는 실제 계정이 생성되지 않습니다. 로그인 화면의 데모 계정으로 계속 둘러보세요.' : '로그인하고 새로운 거래처를 만나보세요.'}</p><Button to="/login" variant="navy">로그인으로 이동</Button></div> : <form className="auth-form" onSubmit={submit}>
      {step === 0 ? <><Field label="이메일" type="email" required autoComplete="email" placeholder="이메일을 입력하세요" {...bind('email')} /><PasswordField required autoComplete="new-password" minLength={8} pattern="(?=.*[A-Za-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}" title="8자 이상, 영문·숫자·특수문자를 포함해 주세요." hint="8자 이상, 영문·숫자·특수문자 포함" placeholder="비밀번호를 입력하세요" {...bind('password')} /><PasswordField label="비밀번호 확인" required autoComplete="new-password" placeholder="비밀번호를 다시 입력하세요" {...bind('confirm')} /></> : <BusinessSignupFields value={business} onChange={setBusiness} />}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">{step === 1 && <Button variant="outline" onClick={() => setStep(0)} disabled={busy}>이전</Button>}<Button type="submit" variant="navy" className="grow" busy={busy}>{step === 0 ? '다음' : '회원가입'}</Button></div>
    </form>}
  </>;
}
