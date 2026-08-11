export interface CatalogCategory {
  categoryId: string;
  name: string;
  icon?: string;
  sortOrder: number;
}

export interface CatalogItem {
  itemId: string;
  categoryId: string | null;
  name: string;
  description?: string | null;
  price: number;
  icon?: string | null;
  color?: string | null;
  isService: boolean;
  trackStock: boolean;
  currentStock: number;
  costAvg: number;
  minStock: number | null;
  maxStock: number | null;
  defaultSupplierId: string | null;
  extensions: Record<string, unknown>;
  isActive: boolean;
}

export interface UpsertCategoryDto {
  name: string;
  icon?: string | null;
  sortOrder?: number;
}

export interface UpdateCategoryDto extends UpsertCategoryDto {
  isActive: boolean;
}

export interface UpsertItemDto {
  categoryId?: string | null;
  name: string;
  description?: string | null;
  price: number;
  icon?: string | null;
  color?: string | null;
  isService: boolean;
  trackStock: boolean;
  minStock?: number | null;
  maxStock?: number | null;
  defaultSupplierId?: string | null;
  extensions?: Record<string, unknown>;
}

export interface UpdateItemDto extends UpsertItemDto {
  isActive: boolean;
}
