import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Package, MessageSquare, Settings, Pencil, BadgeCheck } from 'lucide-react';
import { useResource } from '../../../shared/hooks/useResource';
import { businessApi } from '../api/businessApi';
import { listingApi } from '../../listings/api/listingApi';
import { chatRoomApi } from '../../chat/api/chatRoomApi';
import PageHeading from '../../../shared/ui/PageHeading';
import Button from '../../../shared/ui/Button';
import Badge from '../../../shared/ui/Badge';
import BusinessContact from '../components/BusinessContact';
import { ErrorState, LoadingState } from '../../../shared/ui/Feedback';

export default function MyPage() {
  const { data, loading, error, reload } = useResource(useCallback(async () => {
    const [business, listings, rooms] = await Promise.all([businessApi.me(), listingApi.me(), chatRoomApi.list()]);
    return { business, listings, rooms };
  }, []));
  return <><PageHeading eyebrow="MY BUSINESS" title="내 정보" description="우리 업체의 정보와 거래 활동을 한눈에 확인하세요." />
    {loading ? <LoadingState /> : error ? <ErrorState error={error} retry={reload} /> : <>
      <section className="panel my-profile"><div className="my-profile-heading"><div className="profile-image"><img src="/warehouse.svg" alt="내 업체 예시 이미지" /></div><div><div className="row wrap"><h2>{data.business.name}</h2><Badge><BadgeCheck size={13} />가입 업체</Badge></div><p className="muted">{data.business.industry}</p><p>{data.business.description}</p></div><Button to="/businesses/me/edit" variant="outline" size="sm"><Pencil size={15} />업체 정보 수정</Button></div><BusinessContact businessId={data.business.id} /></section>
      <div className="stat-grid">{[[Package, '등록한 품목', `${data.listings.length}건`, '/listings/me'], [MessageSquare, '채팅방', `${data.rooms.length}건`, '/chat'], [Settings, '계정 설정', '로그인 정보 관리', '/settings']].map(([Icon, label, value, to]) => <Link className="stat-card panel" to={to} key={label}><div className="soft-icon"><Icon size={24} /></div><div><h3>{label}</h3><p>{value}</p></div></Link>)}</div>
      <div className="account-tip"><h3>더 많은 거래처를 만나보세요.</h3><p>취급 품목을 공개하면 관련 품목을 찾는 업체가 우리 회사를 발견할 수 있어요.</p><Button variant="soft" size="sm" to="/listings/new">새 품목 등록</Button></div>
    </>}
  </>;
}
