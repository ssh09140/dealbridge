import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Field, { PasswordField } from '../../../shared/ui/Field';
import Button from '../../../shared/ui/Button';
import useAuth from '../hooks/useAuth';
import { safeReturnPath } from '../../../shared/lib/query';
import { DEMO_MODE } from '../../../app/config';

export default function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  /**
   * AuthContext.login()은 Spring에 로그인 POST를 보내고
   * 이후 checkLogin()을 호출해 사용자 정보를 저장한다.
   */
  async function performLogin(credentials) {
    setBusy(true);
    setError('');

    try {
      await login(credentials);

      // 로그인 전에 접근하려던 페이지가 있다면 해당 페이지로 복귀한다.
      const returnPath = safeReturnPath(location.state?.from);
      navigate(returnPath, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function submit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const credentials = {
      email: formData.get('email'),
      password: formData.get('password'),
    };

    performLogin(credentials);
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      <Field
        label="이메일"
        name="email"
        type="email"
        required
        placeholder="이메일을 입력하세요"
        autoComplete="username"
      />

      <PasswordField
        name="password"
        required
        placeholder="비밀번호를 입력하세요"
        autoComplete="current-password"
      />

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <Button
        type="submit"
        variant="navy"
        className="full-width"
        busy={busy}
      >
        로그인
      </Button>

      {DEMO_MODE && (
        <div className="demo-login">
          <p>입력 없이 시안의 모든 화면을 둘러보세요.</p>
          <Button
            variant="outline"
            className="full-width"
            disabled={busy}
            onClick={() => performLogin({
              email: 'demo@dealbridge.test',
              password: 'Demo123!',
            })}
          >
            데모 계정으로 둘러보기
          </Button>
        </div>
      )}
    </form>
  );
}
