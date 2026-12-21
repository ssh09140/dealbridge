import { apiClient } from '../../../app/apiClient';
import { DEMO_MODE } from '../../../app/config';
import { demoStore } from '../../../mocks/demoStore';
import { queryString } from '../../../shared/lib/query';

/**
 * Spring의 BusinessSearchResponse를 기존 React 카드 구조로 변환한다.
 * 특히 matchedItemNames는 물품 이름 문자열 배열이다.
 */
function mapBusiness(business) {
  return {
    id: business.businessId ?? business.id,
    name: business.businessName ?? business.name,
    industry: business.businessIndustry ?? business.industry,
    // 검색 카드에는 업체 소재지 대신 listing_regions의 거래 가능 지역을 표시한다.
    tradingRegionNames: business.tradingRegionNames ?? [],
    description: business.businessDescription ?? business.description,
    matchedItemNames: business.matchedItemNames ?? [],
    matchedListingTitles: business.matchedListingTitles ?? [],
    matchedItems: business.matchedItems ?? [],
  };
}

export const businessSearchApi = {
  async search(filters) {
    if (DEMO_MODE) {
      const result = await demoStore.search({
        ...filters,
        // 데모 데이터의 이전 필터 키와 호환한다.
        regionCode: filters.region,
      });

      return {
        ...result,
        content: result.content.map(business => ({
          ...business,
          matchedItemNames: business.matchedItems?.map(item => item.item?.name ?? item.title) ?? [],
          tradingRegionNames: business.tradingRegionNames ?? [],
          matchedListingTitles: business.matchedItems?.filter(item =>
            filters.keyword && item.title?.toLowerCase().includes(filters.keyword.toLowerCase())
          ).map(item => item.title) ?? [],
        })),
      };
    }

    // Spring BusinessSearchRequest에 존재하는 필드만 전달한다.
    // category는 카테고리 ID가 아닌 '이름'이며, region은 지역 코드다.
    const query = queryString({
      keyword: filters.keyword,
      category: filters.category,
      itemId: filters.itemId,
      region: filters.region,
      listingType: filters.listingType,
      deliveryType: filters.deliveryType,
      page: filters.page ?? 0,
      size: Math.min(50, Math.max(1, Number(filters.size) || 10)),
    });

    const result = await apiClient(`/api/businesses?${query}`);

    // Spring PostPageResponse는 number가 아니라 page를 반환한다.
    return {
      ...result,
      number: result.page,
      content: (result.content ?? []).map(mapBusiness),
    };
  },
};
