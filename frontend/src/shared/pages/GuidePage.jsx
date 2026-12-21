import { Building2, Package, Search, MessagesSquare } from 'lucide-react';
import PageHeading from '../ui/PageHeading';
import Button from '../ui/Button';

export default function GuidePage() {
  return <div className="container page-section guide-page"><PageHeading eyebrow="GET STARTED" title="딜브릿지 이용 가이드" description="필요한 거래처를 찾고, 직접 대화하는 간편한 B2B 연결." />
    <div className="guide-grid">{[[Building2, '우리 업체 소개하기', '회원가입 후 업체 정보를 입력해 주세요. 연락처와 상세 주소는 로그인한 회원에게만 공개됩니다.', '/signup', '회원가입'], [Package, '취급 품목 등록하기', '공급 가능 또는 구매 희망 품목을 선택하고 취급 지역과 납품 방식을 등록해 주세요.', '/listings/new', '품목 등록'], [Search, '거래처 찾아보기', '산업, 표준 품목, 지역과 거래 유형을 선택하면 조건에 맞는 거래처를 볼 수 있습니다.', '/businesses', '거래처 검색'], [MessagesSquare, '거래처와 대화하기', '업체 상세에서 채팅하기를 눌러 거래 조건을 문의하세요. 같은 거래처와의 대화는 하나의 방으로 이어집니다.', '/chat', '채팅방 보기']].map(([Icon, title, description, to, label]) => <article className="panel guide-card" key={title}><div className="soft-icon"><Icon size={25} /></div><h2>{title}</h2><p className="muted">{description}</p><Button to={to} variant="outline" size="sm">{label}</Button></article>)}</div>
    <p className="guide-footnote">딜브릿지는 거래처 탐색과 대화를 연결합니다. 주문·결제·견적서 발행 기능은 제공하지 않습니다.</p>
  </div>;
}
