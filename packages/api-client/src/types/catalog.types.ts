export interface CatalogCategory {
  categoryId: string;
  name: string;
  icon?: string;
  sortOrder: number;
}

export interface CatalogItem {
  itemId: string;
  categoryId: string;
  name: string;
  description?: string;
  price: number;
  icon?: string;
  color?: string;
  extensions: Record<string, unknown>;
}
