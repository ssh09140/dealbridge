import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BusinessSignupFields from './BusinessSignupFields';
import { businessApi } from '../api/businessApi';
import Button from '../../../shared/ui/Button';
import { useToast } from '../../../shared/ui/ToastProvider';

export default function BusinessForm({ initial }) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const { name, industry, regionCode, address, description, phone, contactEmail } = value;
      await businessApi.update({ name, industry, regionCode, address, description, phone, contactEmail });
      toast('업체 정보를 수정했습니다.'); navigate('/mypage');
    } catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }
  return <form className="panel editor-form" onSubmit={submit}><BusinessSignupFields value={value} onChange={setValue} editing />{error && <p className="form-error" role="alert">{error}</p>}<div className="form-actions"><Button to="/mypage" variant="outline">취소</Button><Button type="submit" busy={busy}>변경 내용 저장</Button></div></form>;
}
