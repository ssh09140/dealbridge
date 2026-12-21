import { EmptyState } from '../ui/Feedback';
import Button from '../ui/Button';

export default function NotFoundPage() {
  return <div className="container page-section"><EmptyState title="페이지를 찾을 수 없습니다." description="주소를 확인하거나 홈에서 다시 시작해 주세요." action={<Button to="/">홈으로 이동</Button>} /></div>;
}
