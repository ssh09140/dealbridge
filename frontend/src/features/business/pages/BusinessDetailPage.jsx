import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronRight,
  MapPin,
  Building2,
  Star
} from 'lucide-react';

import { businessApi } from '../api/businessApi';
import { reviewApi } from '../api/reviewApi';

import BusinessContact from '../components/BusinessContact';
import BusinessListingReadOnly from '../components/BusinessListingReadOnly';
import ChatStartButton from '../components/ChatStartButton';
import BusinessReview from '../components/BusinessReview';
import BusinessActions from '../components/BusinessActions';

// 공통 즐겨찾기 버튼: 등록/해제 상태와 노란색 별 표시를 담당
import FavoriteButton from '../../favorites/components/FavoriteButton';

import useAuth from '../../auth/hooks/useAuth';
import { useResource } from '../../../shared/hooks/useResource';
import { ErrorState, LoadingState } from '../../../shared/ui/Feedback';
import { ListingBadge } from '../../../shared/ui/Badge';
import { DEMO_MODE } from '../../../app/config';

export default function BusinessDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [tab, setTab] = useState('info');

  // 업체 상세 정보 조회
  const {
    data,
    loading,
    error,
    reload
  } = useResource(
    useCallback(
      () => businessApi.detail(id),
      [id]
    )
  );

  // 업체 평균 별점 및 평가 개수 조회
  const {
    data: reviewSummary,
    reload: reloadReviewSummary
  } = useResource(
    useCallback(
      () => reviewApi.summary(id),
      [id]
    ),
    {
      keepPreviousData: true
    }
  );

  // API도 활성 품목만 반환하지만 프론트에서도 비활성 품목을 제외한다.
  // 동일 배열을 배지·탭 개수·목록에 적용해 화면 간 불일치를 막는다.
  const activeListings = (data?.listings ?? []).filter(item => item.active === true);

  // 평가 탭을 열고 최신 평가 요약을 다시 조회
  function openReviewTab() {
    setTab('reviews');
    reloadReviewSummary();
  }

  return (
    <div className="container page-section detail-page">
      {/* 현재 위치 */}
      <nav
        className="breadcrumb"
        aria-label="현재 위치"
      >
        <Link to="/businesses">
          거래처 검색
        </Link>

        <ChevronRight size={14} />

        <span>업체 상세</span>
      </nav>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState
          error={error}
          retry={reload}
        />
      ) : (
        <>
          {/* 업체 프로필 */}
          <section className="panel business-profile">
            <div className="profile-image">
              <img
                src="/warehouse.svg"
                alt={`${data.name} 예시 이미지`}
              />
            </div>

            <div className="profile-summary">
              <div className="row wrap">
                <h1>{data.name}</h1>

                {[
                  ...new Set(
                    activeListings.map(item => item.listingType)
                  )
                ].map(type => (
                  <ListingBadge
                    key={type}
                    type={type}
                  />
                ))}
              </div>

              {/* 산업 분야 및 업체 소재지 */}
              <p className="business-meta">
                <Building2 size={16} />
                {data.industry}

                <span />

                <MapPin size={16} />
                {data.city}
              </p>

              {/* 평균 별점 및 평가 개수 */}
              {reviewSummary && (
                <button
                  type="button"
                  className="business-profile-rating"
                  onClick={openReviewTab}
                  aria-label="업체 평가 보기"
                >
                  <Star
                    size={18}
                    fill={
                      reviewSummary.reviewCount > 0
                        ? 'currentColor'
                        : 'none'
                    }
                  />

                  <strong>
                    {reviewSummary.averageRating == null
                      ? '-'
                      : Number(
                        reviewSummary.averageRating
                      ).toFixed(1)}
                  </strong>

                  <span>
                    평가 {reviewSummary.reviewCount}개
                  </span>
                </button>
              )}

              {/* 업체 소개 */}
              <p>{data.description}</p>
            </div>

            <div className="row wrap">
              {/* 채팅 시작 */}
              <ChatStartButton businessId={data.id} />

              {/* 즐겨찾기 등록 및 해제: 공통 버튼에서 API 요청과 별 상태 관리 */}
              <FavoriteButton
                businessId={data.id}
                showLabel
              />

              {/* 로그인한 다른 업체에 대해서만 신고·차단 기능 표시 */}
              {!DEMO_MODE &&
                user?.businessId != null &&
                Number(user.businessId) !== Number(data.id) && (
                  <BusinessActions
                    key={`${user.businessId}-${data.id}`}
                    businessId={data.id}
                  />
                )}
            </div>
          </section>

          {/* 업체 상세 탭 */}
          <section className="panel detail-content">
            <div
              className="tabs"
              aria-label="업체 상세 보기"
            >
              {/* 업체 정보 탭 */}
              <button
                className={tab === 'info' ? 'active' : ''}
                aria-pressed={tab === 'info'}
                onClick={() => {
                  setTab('info');
                  reloadReviewSummary();
                }}
              >
                업체 정보
              </button>

              {/* 등록 품목 탭 */}
              <button
                className={tab === 'listings' ? 'active' : ''}
                aria-pressed={tab === 'listings'}
                onClick={() => {
                  setTab('listings');
                  reloadReviewSummary();
                }}
              >
                등록 품목

                <span>
                  {
                    activeListings.length
                  }
                </span>
              </button>

              {/* 업체 평가 탭 */}
              <button
                className={tab === 'reviews' ? 'active' : ''}
                aria-pressed={tab === 'reviews'}
                onClick={openReviewTab}
              >
                업체 평가

                {reviewSummary && (
                  <span>
                    {reviewSummary.reviewCount}
                  </span>
                )}
              </button>
            </div>

            {/* 업체 정보 */}
            {tab === 'info' && (
              <div className="detail-body">
                <h2>업체 정보</h2>

                <dl className="info-list">
                  <div>
                    <dt>업체명</dt>
                    <dd>{data.name}</dd>
                  </div>

                  <div>
                    <dt>산업 분야</dt>
                    <dd>{data.industry}</dd>
                  </div>

                  <div>
                    <dt>업체 소개</dt>
                    <dd>{data.description}</dd>
                  </div>
                </dl>

                <h2 className="section-title">
                  연락처 정보
                </h2>

                <BusinessContact
                  businessId={data.id}
                />
              </div>
            )}

            {/* 등록 품목 */}
            {tab === 'listings' && (
              <div className="detail-body">
                <BusinessListingReadOnly
                  listings={activeListings}
                />
              </div>
            )}

            {/* 업체 평가 */}
            {tab === 'reviews' && (
              <div className="detail-body">
                <BusinessReview
                  key={`${data.id}-${user?.businessId ?? 'guest'}`}
                  businessId={data.id}
                  myBusinessId={user?.businessId}
                  onSummaryChange={reloadReviewSummary}
                />
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
