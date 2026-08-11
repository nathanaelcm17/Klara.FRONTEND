import { http } from './http';
import type { CatalogCategory, CatalogItem, UpdateCategoryDto, UpdateItemDto, UpsertCategoryDto, UpsertItemDto } from './types/catalog.types';

export const catalogApi = {
  getCategories: () => http.get<CatalogCategory[]>('/api/v1/catalog/categories'),
  createCategory: (dto: UpsertCategoryDto) => http.post<CatalogCategory>('/api/v1/catalog/categories', dto),
  updateCategory: (categoryId: string, dto: UpdateCategoryDto) =>
    http.patch<CatalogCategory>(`/api/v1/catalog/categories/${categoryId}`, dto),
  deleteCategory: (categoryId: string) => http.delete<void>(`/api/v1/catalog/categories/${categoryId}`),

  getItems: (categoryId?: string) =>
    http.get<CatalogItem[]>('/api/v1/catalog/items', { params: categoryId ? { categoryId } : undefined }),
  getItemById: (itemId: string) => http.get<CatalogItem>(`/api/v1/catalog/items/${itemId}`),
  createItem: (dto: UpsertItemDto) => http.post<CatalogItem>('/api/v1/catalog/items', dto),
  updateItem: (itemId: string, dto: UpdateItemDto) => http.patch<CatalogItem>(`/api/v1/catalog/items/${itemId}`, dto),
  deleteItem: (itemId: string) => http.delete<void>(`/api/v1/catalog/items/${itemId}`),
};
