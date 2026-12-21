import { Package, ShoppingCart, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import FavoriteButton from '../../favorites/components/FavoriteButton';
import HighlightText from './HighlightText';

const PREVIEW_LIMIT = 3;

// 원래 순서는 유지하면서 검색어와 일치하는 품목을 맨 앞으로 이동한다.
// 제목(title)으로 검색했을 때도 해당 품목이 먼저 표시되도록 제목까지 검사한다.
function getSortedItems(items, keyword) {
  const query = String(keyword ?? '').trim().toLocaleLowerCase();
  const unique = new Map();

  for (const item of items) {
    const name = String(item.itemName ?? item.item?.name ?? item.title ?? '').trim();
    if (!name) continue;

    const key = name.toLocaleLowerCase();
    const title = String(item.title ?? '').toLocaleLowerCase();
    const lowerName = name.toLocaleLowerCase();
    const score = !query ? 2
      : lowerName === query ? 0
      : lowerName.includes(query) || title.includes(query) ? 1
      : 2;

    // 같은 품목명으로 여러 리스팅이 있을 때 더 높은 검색 적합도를 보존한다.
    if (!unique.has(key) || score < unique.get(key).score) {
      unique.set(key, { name, score, order: unique.get(key)?.order ?? unique.size });
    }
  }

  return [...unique.values()]
    .sort((a, b) => a.score - b.score || a.order - b.order)
    .map(item => item.name);
}

function ListingGroup({ type, names, keyword }) {
  if (names.length === 0) return null;

  const supply = type === 'SUPPLY';
  const shown = names.slice(0, PREVIEW_LIMIT);
  const remaining = names.length - shown.length;
  const label = supply ? '공급 가능' : '구매 희망';
  const Icon = supply ? Package : ShoppingCart;

  return (
    <div className={`business-listing-box ${supply ? 'business-listing-box--supply' : 'business-listing-box--demand'}`}>
      <div className="business-listing-heading">
        <span className="business-listing-title"><Icon size={17} aria-hidden="true" />{label}</span>
        <span className="business-listing-count">총 {names.length}개</span>
      </div>

      <div className="business-listing-items">
        {shown.map(name => (
          <span className={`business-listing-chip ${keyword && name.toLocaleLowerCase().includes(keyword.trim().toLocaleLowerCase()) ? 'business-listing-chip--matched' : ''}`} key={name}>
            <HighlightText text={name} keyword={keyword} />
          </span>
        ))}

        {remaining > 0 && (
          <div className="business-listing-more">
            {/* 마우스 호버 / 키보드 포커스에서 팝오버 표시. 클릭 이벤트 없음. */}
            <button type="button" className="business-listing-more-trigger" aria-label={`${label} 전체 ${names.length}개 품목 보기 (마우스를 올리세요)`}>
              +{remaining}개 더보기
            </button>
            <div className="business-listing-popover" role="tooltip">
              <div className="business-listing-popover-inner">
                <div className="business-listing-popover-heading">{label} 품목 전체 ({names.length})</div>
                {keyword?.trim() && (
                  <p className="business-listing-popover-guide"><Search size={13} aria-hidden="true" /> 검색어와 일치하는 품목을 먼저 표시해요.</p>
                )}
                <div className="business-listing-popover-items">
                  {names.map(name => (
                    <span className={`business-listing-chip ${keyword && name.toLocaleLowerCase().includes(keyword.trim().toLocaleLowerCase()) ? 'business-listing-chip--matched' : ''}`} key={name}>
                      <HighlightText text={name} keyword={keyword} />
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function BusinessCard({ business, keyword = '' }) {
  const businessId = business.businessId ?? business.id;
  const detailPath = `/businesses/${businessId}`;
  const matchedItems = business.matchedItems ?? [];
  const itemNames = business.matchedItemNames ?? [];
  // allItems는 검색된 업체의 전체 활성 품목 중 선택 지역(또는 전국)에 거래 가능한 항목.
  // 검색어는 노출 여부가 아니라 품목의 표시 순서에만 사용한다.
  const visibleItems = business.allItems ?? matchedItems;
  const supplyNames = getSortedItems(visibleItems.filter(item => item.listingType === 'SUPPLY'), keyword);
  const demandNames = getSortedItems(visibleItems.filter(item => item.listingType === 'DEMAND'), keyword);
  const normalizedKeyword = keyword.trim().toLocaleLowerCase();

  return (
    <article className="business-card">
      <Link to={detailPath} className={`business-image business-image--${businessId % 3}`} tabIndex={-1} aria-hidden="true">
        <img src="/warehouse.svg" alt="" />
      </Link>

      <div className="business-card-content">
        <div className="business-title">
          <Link to={detailPath}><h3><HighlightText text={business.name} keyword={keyword} /></h3></Link>
        </div>

        {/* 검색 카드에서는 거래 가능 지역을 표시하지 않는다.
            지역 필터 적용 및 품목 노출 조건은 기존 백엔드/검색 데이터 그대로 유지한다. */}
        <div className="business-card-meta">
          <span className="business-card-industry">
            <HighlightText text={business.industry} keyword={keyword} />
          </span>
        </div>

        <p className="business-description"><HighlightText text={business.description} keyword={keyword} /></p>

        {/* 구형 서버 DTO에는 공급/구매 구분 없이 matchedItemNames만 있을 수 있다. */}
        {matchedItems.length === 0 && itemNames.length > 0 && (
          <div className="item-tags">
            {itemNames.map(name => <span key={name}><HighlightText text={name} keyword={keyword} /></span>)}
          </div>
        )}

        {normalizedKeyword && business.matchedListingTitles?.some(title =>
          title.toLocaleLowerCase().includes(normalizedKeyword)
        ) && (
          <div className="item-tags matched-listing-titles">
            {business.matchedListingTitles
              .filter(title => title.toLocaleLowerCase().includes(normalizedKeyword))
              .slice(0, 3)
              .map(title => <span key={title}><HighlightText text={title} keyword={keyword} /></span>)}
          </div>
        )}

        <div className="business-listing-grid">
          <ListingGroup type="SUPPLY" names={supplyNames} keyword={keyword} />
          <ListingGroup type="DEMAND" names={demandNames} keyword={keyword} />
        </div>
      </div>

      {/* 즐겨찾기 및 상세보기 기능은 기존 컴포넌트를 그대로 사용한다. */}
      <div className="business-card-actions">
        <FavoriteButton businessId={businessId} />
        <Link className="business-detail-link" to={detailPath}>상세보기</Link>
      </div>
    </article>
  );
}
