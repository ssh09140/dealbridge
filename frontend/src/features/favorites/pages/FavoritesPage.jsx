import { useCallback, useEffect } from 'react';
import { Building2, Star } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { favoriteApi } from '../api/favoriteApi';
import useFavorites from '../hooks/useFavorites';
import FavoriteButton from '../components/FavoriteButton';
import Pagination from '../../search/components/Pagination';
import { useResource } from '../../../shared/hooks/useResource';
import { ErrorState, EmptyState, LoadingState } from '../../../shared/ui/Feedback';
import PageHeading from '../../../shared/ui/PageHeading';

export default function FavoritesPage() {
  const [params, setParams] = useSearchParams();
  const { version, error: favoriteStateError, reload: reloadFavoriteState } = useFavorites();

  const page = Math.max(0, Number(params.get('page')) || 0);
  const sort = params.get('sort') === 'name' ? 'name' : 'recent';
  const size = 10;

  // 목록 GET은 Spring FavoritePageResponse의 content 배열을 읽는다.
  const { data, loading, error, reload } = useResource(
    useCallback(() => {
      void version;
      return favoriteApi.list({ page, size, sort });
    }, [page, size, sort, version])
  );

  function updateParams(values) {
    const next = new URLSearchParams(params);

    for (const [key, value] of Object.entries(values)) {
      next.set(key, String(value));
    }

    setParams(next);
  }

  function changeSort(event) {
    // 정렬 기준이 변경되면 첫 번째 페이지로 이동한다.
    updateParams({ sort: event.target.value, page: 0 });
  }

  // 현재 페이지 마지막 항목을 삭제했다면 이전 페이지로 돌아간다.
  // 데이터 갱신은 FavoriteContext의 version 변경으로 자동 발생한다.
  const favorites = data?.content ?? [];
  const isOutOfRange = !loading && data && page > 0 && page >= data.totalPages;

  useEffect(() => {
    if (isOutOfRange) {
      // 페이지의 마지막 즐겨찾기를 취소해 비었을 때 이전 페이지로 복귀
      setParams(previous => {
        const next = new URLSearchParams(previous);
        next.set('page', String(Math.max(0, data.totalPages - 1)));
        return next;
      });
    }
  }, [isOutOfRange, data?.totalPages, setParams]);

  return (
    <>
      <PageHeading
        eyebrow="MY FAVORITES"
        title="즐겨찾기"
        description="관심 있는 업체를 저장하고 다시 확인해 보세요."
      />

      <section className="panel favorites-panel">
        <div className="favorites-toolbar">
          <h2>
            <Star size={20} />
            즐겨찾기 업체
            <span className="favorites-count">{data?.totalElements ?? 0}개</span>
          </h2>

          <label className="favorites-sort-label">
            정렬
            <select className="input favorites-sort" value={sort} onChange={changeSort}>
              <option value="recent">최신순</option>
              <option value="name">업체 이름순</option>
            </select>
          </label>
        </div>

        {favoriteStateError && (
          <div className="favorites-warning" role="alert">
            즐겨찾기 별 상태를 불러오지 못했어.
            <button type="button" onClick={reloadFavoriteState}>다시 시도</button>
          </div>
        )}

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState error={error} retry={reload} />
        ) : favorites.length === 0 ? (
          <EmptyState
            title="아직 즐겨찾기한 업체가 없습니다."
            description="거래처 검색에서 관심 업체의 별 버튼을 눌러 보세요."
            action={<Link className="btn btn--primary" to="/businesses">거래처 검색하기</Link>}
          />
        ) : (
          <div className="favorites-list">
            {favorites.map(favorite => (
              <article className="favorite-card" key={favorite.favoriteId}>
                <Link
                  to={`/businesses/${favorite.businessId}`}
                  className="favorite-card-image"
                  aria-label={`${favorite.businessName} 상세보기`}
                >
                  <Building2 size={32} />
                </Link>

                <div className="favorite-card-info">
                  <Link to={`/businesses/${favorite.businessId}`}>
                    <h3>{favorite.businessName}</h3>
                  </Link>
                  <span className="favorite-industry">{favorite.businessIndustry}</span>
                  <p>{favorite.businessDescription || '업체 소개가 없습니다.'}</p>
                </div>

                <div className="favorite-card-actions">
                  <FavoriteButton businessId={favorite.businessId} />
                  <Link className="favorite-detail-link" to={`/businesses/${favorite.businessId}`}>
                    상세보기
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && !error && data && (
          <Pagination
            page={page}
            totalPages={data.totalPages}
            onChange={newPage => updateParams({ page: newPage })}
          />
        )}
      </section>
    </>
  );
}
