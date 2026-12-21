import { apiClient } from '../../../app/apiClient';
import { DEMO_MODE } from '../../../app/config';
import { categories, items, regions } from '../../../mocks/data';

export const catalogApi = {
  categories: async () =>
      DEMO_MODE ? categories : apiClient('/api/categories'),

  items: async categoryId =>
      DEMO_MODE
          ? items.filter(item =>
          // 수정 된 코드 /////////
              !categoryId || Number(item.categoryId) === Number(categoryId))
          /////////////////////////
          : apiClient(
              `/api/items${categoryId ? `?categoryId=${encodeURIComponent(categoryId)}` : ''}`
          ),

  regions: async () =>
      DEMO_MODE ? regions : apiClient('/api/regions'),
};
