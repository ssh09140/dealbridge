import { useCallback } from 'react';
import { Check, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { catalogApi } from '../../listings/api/catalogApi';
import { useResource } from '../../../shared/hooks/useResource';
import Field from '../../../shared/ui/Field';
import { ErrorState, LoadingState } from '../../../shared/ui/Feedback';

export default function SearchFilter({ filters, onChange, onReset }) {
  const { data, loading, error, reload } = useResource(
    useCallback(async () => {
      // Spring 검색은 categoryId가 아니라 카테고리 이름(category)을 사용한다.
      const [categories, regions] = await Promise.all([
        catalogApi.categories(),
        catalogApi.regions(),
      ]);

      const selectedCategory = categories.find(
        category => category.name === filters.category
      );

      // 단, 표준 품목 목록 API는 categoryId를 받아서 조회한다.
      const items = await catalogApi.items(selectedCategory?.id);

      return {
        categories,
        regions,
        items,
      };
    }, [filters.category])
  );

  return (
    <aside className="filter-panel panel">
      <div className="filter-title">
        <h2 id="industry-filter-title">
          <SlidersHorizontal size={18} />
          산업 카테고리
        </h2>

        <button
          type="button"
          className="filter-reset"
          aria-label="검색 조건 초기화"
          onClick={onReset}
        >
          <RotateCcw size={16} aria-hidden="true" /> 초기화
        </button>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState error={error} retry={reload} />
      ) : (
        <>
          <fieldset className="industry-options" aria-labelledby="industry-filter-title">

            {[
              { id: '', name: '전체 산업', value: '' },
              ...data.categories.map(category => ({
                ...category,
                value: category.name,
              })),
            ].map(category => (
              <div key={category.id} className="industry-option">
                <input
                  type="radio"
                  name="category"
                  checked={(filters.category || '') === category.value}
                  id={`cate${category.id}`}
                  onChange={() => onChange({
                    category: category.value,
                    itemId: '',
                  })}
                />
                <label htmlFor={`cate${category.id}`}>
                  {category.name}
                  <Check size={17} strokeWidth={2.5} aria-hidden="true" />
                </label>
              </div>
            ))}
          </fieldset>

          <div className="filter-group selection_group">
            <Field
              label="표준 품목"
              as="select"
              value={filters.itemId || ''}
              onChange={event => onChange({ itemId: event.target.value })}
            >
              <option value="">전체 품목</option>
              {data.items.map(item => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </Field>

            <Field
              label="거래 가능 지역"
              as="select"
              value={filters.region || ''}
              onChange={event => onChange({ region: event.target.value })}
            >
              {/* 빈 값은 지역 제한 없음, ALL은 전국 거래 등록의 지역 코드다. */}
              <option value="">전체 지역</option>
              {data.regions
                .filter(region => region.code !== 'ALL')
                .map(region => (
                  <option key={region.code} value={region.code}>
                    {region.name}
                  </option>
                ))}
            </Field>

            <Field
              label="거래 유형"
              as="select"
              value={filters.listingType || ''}
              onChange={event => onChange({ listingType: event.target.value })}
            >
              <option value="">전체 유형</option>
              <option value="SUPPLY">공급 가능</option>
              <option value="DEMAND">구매 희망</option>
            </Field>

            <Field
              label="납품 방식"
              as="select"
              value={filters.deliveryType || ''}
              onChange={event => onChange({ deliveryType: event.target.value })}
            >
              <option value="">전체 방식</option>
              <option value="REGULAR">정기 납품</option>
              <option value="ONCE">일회 납품</option>
            </Field>
          </div>
        </>
      )}
    </aside>
  );
}
