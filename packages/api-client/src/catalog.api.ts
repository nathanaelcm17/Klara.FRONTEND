import { http } from './http';
import type { CatalogCategory, CatalogItem } from './types/catalog.types';

export const catalogApi = {
  getCategories: () => http.get<CatalogCategory[]>('/api/v1/catalog/categories'),

  getItems: (categoryId?: string) =>
    http.get<CatalogItem[]>('/api/v1/catalog/items', { params: categoryId ? { categoryId } : undefined }),
};
