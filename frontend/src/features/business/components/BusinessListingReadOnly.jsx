import { useCallback, useMemo, useState } from 'react';
import { MapPin, Package, ShoppingCart, Truck } from 'lucide-react';
import { EmptyState } from '../../../shared/ui/Feedback';
import { useResource } from '../../../shared/hooks/useResource';
import { catalogApi } from '../../listings/api/catalogApi';

const TABS = [
  { type: 'SUPPLY', label: '공급 가능', Icon: Package },
  { type: 'DEMAND', label: '구매 희망', Icon: ShoppingCart },
];

const DELIVERY_LABELS = {
  REGULAR: '정기 납품',
  ONCE: '일회 납품',
  BOTH: '정기·일회 납품',
};

// 업체명이나 '공급 가능/구매 희망'이 포함된 기존 등록 제목 대신
// 상품 데이터의 품목명을 우선 사용한다. 품목명이 없다면 제목에서 중복 접미사를 제거한다.
function getDisplayName(listing) {
  const itemName = String(listing.item?.name ?? listing.itemName ?? '').trim();
  if (itemName) return itemName;

  const original = String(listing.title ?? '').trim();
  const withoutBusiness = original.split('|')[0].trim();
  return withoutBusiness
    .replace(/\s*(공급\s*가능|구매\s*희망)\s*$/u, '')
    .trim() || '이름 없는 품목';
}

// 지역 코드의 실제 명칭은 GET /api/regions의 code/name 매핑을 사용한다.
// 데이터에 존재하지 않는 코드는 임의로 번역하지 않고 원래 코드를 표시한다.
function getRegions(regionCodes, regionNameMap, regionsLoading, regionsError) {
  if (!Array.isArray(regionCodes) || regionCodes.length === 0) return '정보 없음';
  if (regionCodes.includes('ALL')) return regionNameMap.get('ALL') ?? '전국';
  if (regionsLoading) return '지역 정보 불러오는 중';
  if (regionsError) return '지역명 조회 실패';
  return [...new Set(regionCodes)]
    .map(code => regionNameMap.get(code) ?? code)
    .join(', ');
}

function ListingItem({ listing, regionNameMap, regionsLoading, regionsError }) {
  const regions = getRegions(listing.regionCodes, regionNameMap, regionsLoading, regionsError);
  const delivery = DELIVERY_LABELS[listing.deliveryType] ?? '납품 방식 협의';
  const description = String(listing.description ?? '').trim();

  return (
    <article className="business-tab-listing">
      <div className="business-tab-listing-main">
        <span className="business-tab-listing-copy">
          <strong className="business-tab-listing-name">{getDisplayName(listing)}</strong>
          {description && <span className="business-tab-listing-description">{description}</span>}
          <span className="business-tab-listing-metadata">
            <span><Truck size={15} aria-hidden="true" /> 납품 방식 <b>{delivery}</b></span>
            <span><MapPin size={15} aria-hidden="true" /> 거래 가능 지역 <b>{regions}</b></span>
          </span>
        </span>
      </div>
    </article>
  );
}

export default function BusinessListingReadOnly({ listings = [] }) {
  // 상세 화면의 탭을 열 때 지역 카탈로그를 조회한다.
  // 기존 지역 데이터 소스를 재사용하여 신규 지역이 생겨도 코드 수정 없이 이름을 표시한다.
  const loadRegions = useCallback(() => catalogApi.regions(), []);
  const { data: regionData, loading: regionsLoading, error: regionsError } = useResource(loadRegions);
  const regionNameMap = useMemo(
    () => new Map((Array.isArray(regionData) ? regionData : [])
      .filter(region => region?.code && region?.name)
      .map(region => [region.code, region.name])),
    [regionData]
  );

  // API에서 공개 품목만 내려주더라도 화면에서 한 번 더 활성 여부를 확인한다.
  const activeListings = (Array.isArray(listings) ? listings : [])
    .filter(listing => listing?.active === true);
  const supplyItems = activeListings.filter(listing => listing.listingType === 'SUPPLY');
  const demandItems = activeListings.filter(listing => listing.listingType === 'DEMAND');

  const [selectedTab, setSelectedTab] = useState(() => supplyItems.length > 0 ? 'SUPPLY' : 'DEMAND');
  // 공급 품목이 없으면 처음에는 구매 탭을 열지만 빈 탭도 사용자가 선택할 수 있다.
  const currentTab = selectedTab;
  const displayed = currentTab === 'SUPPLY' ? supplyItems : demandItems;

  if (!activeListings.length) {
    return <EmptyState title="공개된 품목이 없습니다." />;
  }

  return (
    <section className="business-listing-tabs" aria-label="등록 품목 리스트">
      <header className="business-listing-tabs-header">
        <div>
          <h2>등록 품목 리스트</h2>
          <p>공급 가능 품목과 구매 희망 품목을 구분하여 확인할 수 있습니다.</p>
        </div>
        <span className="business-listing-total">총 {activeListings.length}건</span>
      </header>

      <div className="business-listing-tab-bar" role="tablist" aria-label="품목 거래 유형">
        {TABS.map(({ type, label, Icon }) => {
          const count = type === 'SUPPLY' ? supplyItems.length : demandItems.length;
          return (
            <button
              key={type}
              type="button"
              role="tab"
              id={`business-listing-tab-${type.toLowerCase()}`}
              aria-controls="business-listing-tab-panel"
              aria-selected={currentTab === type}
              className={`business-listing-tab business-listing-tab--${type.toLowerCase()}${currentTab === type ? ' is-selected' : ''}`}
              onClick={() => setSelectedTab(type)}
            >
              <Icon size={20} aria-hidden="true" /> {label} <span>{count}건</span>
            </button>
          );
        })}
      </div>

      <div
        id="business-listing-tab-panel"
        role="tabpanel"
        aria-labelledby={`business-listing-tab-${currentTab.toLowerCase()}`}
        className="business-listing-tab-panel"
      >
        {displayed.length === 0 ? (
          <div className="business-listing-tab-empty">이 유형으로 등록된 활성 품목이 없습니다.</div>
        ) : (
          <div className="business-listing-tab-items">
            {displayed.map((listing, index) => (
              <ListingItem
                key={listing.id ?? `${currentTab}-${index}`}
                listing={listing}
                regionNameMap={regionNameMap}
                regionsLoading={regionsLoading}
                regionsError={regionsError}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
