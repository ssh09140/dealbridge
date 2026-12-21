import { SearchX } from 'lucide-react';
import Button from './Button';

export function EmptyState({ title = '아직 등록된 내용이 없습니다.', description, action }) {
  return <div className="empty-state"><SearchX size={36} strokeWidth={1.5} /><h2>{title}</h2><p className="muted">{description}</p>{action}</div>;
}
export function LoadingState() {
  return <div className="loading-state" role="status"><span className="spinner" />불러오는 중입니다.</div>;
}
export function ErrorState({ error, retry }) {
  return <div className="error-state" role="alert"><p>{error?.message || '정보를 불러오지 못했습니다.'}</p>{retry && <Button variant="outline" onClick={retry}>다시 시도</Button>}</div>;
}
