import { useCallback } from 'react';
import { LockKeyhole } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { businessApi } from '../api/businessApi';
import useAuth from '../../auth/hooks/useAuth';
import { useResource } from '../../../shared/hooks/useResource';
import Button from '../../../shared/ui/Button';
import { ErrorState, LoadingState } from '../../../shared/ui/Feedback';

function ContactDetails({ businessId }) {
  const { data, loading, error, reload } = useResource(useCallback(() => businessApi.contact(businessId), [businessId]));
  if (loading) return <LoadingState />;
  if (error) return <ErrorState error={error} retry={reload} />;
  return <dl className="info-list"><div><dt>연락처</dt><dd>{data.phone || '미등록'}</dd></div><div><dt>이메일</dt><dd>{data.contactEmail || '미등록'}</dd></div><div><dt>주소</dt><dd>{data.address || '미등록'}</dd></div></dl>;
}
export default function BusinessContact({ businessId }) {
  const { user } = useAuth();
  const location = useLocation();
  if (user) return <ContactDetails businessId={businessId} />;
  return <div className="contact-locked"><LockKeyhole size={23} /><div><h3>연락처와 상세 주소는 로그인 후 확인할 수 있어요.</h3><p className="muted">딜브릿지에서 새로운 거래처와 연결하세요.</p></div><Button to="/login" state={{ from: location.pathname }} variant="outline" size="sm">로그인</Button></div>;
}
