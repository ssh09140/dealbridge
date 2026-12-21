import { apiClient } from '../../../app/apiClient';
import { DEMO_MODE } from '../../../app/config';
import { demoStore } from '../../../mocks/demoStore';
import { queryString } from '../../../shared/lib/query';

// Spring FavoriteController: /api/favorites
// Spring의 페이지 응답은 content를 사용한다. 과거 favorites 필드도 호환한다.
export const favoriteApi = {
  async list({ page = 0, size = 10, sort = 'recent' } = {}) {
    if (DEMO_MODE) {
      return demoStore.favorites({ page, size, sort });
    }

    const query = queryString({ page, size, sort });
    const response = await apiClient(`/api/favorites?${query}`);

    // 서버 DTO 변경 전후(content / favorites) 모두 동일한 프론트 형식으로 정규화.
    return {
      ...response,
      content: response?.content ?? response?.favorites ?? [],
    };
  },

  // 업체 ID만 URL로 전송한다. 사용자 ID는 Spring Principal에서 조회한다.
  add(businessId) {
    if (DEMO_MODE) {
      return demoStore.addFavorite(businessId);
    }

    return apiClient(`/api/favorites/${businessId}`, {
      method: 'POST',
    });
  },

  remove(businessId) {
    if (DEMO_MODE) {
      return demoStore.removeFavorite(businessId);
    }

    return apiClient(`/api/favorites/${businessId}`, {
      method: 'DELETE',
    });
  },
};
