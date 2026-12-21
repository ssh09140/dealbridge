import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeading from '../../../shared/ui/PageHeading';
import SearchBar from '../components/SearchBar';
import SearchFilter from '../components/SearchFilter';
import BusinessList from '../components/BusinessList';
import Pagination from '../components/Pagination';
import { businessSearchApi } from '../api/businessSearchApi';
import { useResource } from '../../../shared/hooks/useResource';
import { ErrorState, LoadingState } from '../../../shared/ui/Feedback';

export default function BusinessSearchPage() {
  const [params, setParams] = useSearchParams();
  const serialized = params.toString();
  const filters = Object.fromEntries(params);

  // 주소의 검색 조건이 바뀌면 Spring GET /api/businesses를 다시 호출한다.
  const { data, loading, error, reload } = useResource(
    useCallback(() => {
      const currentFilters = Object.fromEntries(
        new URLSearchParams(serialized)
      );

      return businessSearchApi.search(currentFilters);
    }, [serialized])
  );

  function update(values) {
    const next = new URLSearchParams(params);

    // 필터나 검색어가 바뀔 때만 첫 페이지로 돌아간다.
    if (!Object.hasOwn(values, 'page')) {
      next.delete('page');
    }

    for (const [key, value] of Object.entries(values)) {
      if (value === '' || value === null || value === undefined) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    }

    setParams(next);
  }

  return (
    <div className="container page-section">
      <PageHeading
        eyebrow="FIND YOUR PARTNER"
        title="거래처 검색"
        description="필요한 품목, 원하는 지역의 비즈니스 파트너를 찾아보세요."
      />

      <SearchBar
        initialValue={filters.keyword}
        onSearch={keyword => update({ keyword })}
      />

      <SearchFilter
        filters={filters}
        onChange={update}
        onReset={() => setParams({})}
      />

      <div className="search-layout">
        <section className="search-results" aria-label="거래처 검색 결과">
          <div className="results-toolbar">
            <h2>
              검색 결과
              <span>{data?.totalElements ?? '—'}</span>
              <small>개 업체</small>
            </h2>
          </div>

          {loading ? (
            <LoadingState />
          ) : error ? (
            <ErrorState error={error} retry={reload} />
          ) : (
            <>
              <BusinessList businesses={data.content} keyword={filters.keyword ?? ''} />
              {/* PostPageResponse의 page는 0부터 시작한다. */}
              <Pagination
                page={data.number}
                totalPages={data.totalPages}
                onChange={page => update({ page })}
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
