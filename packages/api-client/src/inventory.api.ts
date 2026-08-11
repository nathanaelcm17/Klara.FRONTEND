import { http } from './http';
import type { CreateEntryDto, InventoryEntry, Supplier, UpdateSupplierDto, UpsertSupplierDto } from './types/inventory.types';

export const inventoryApi = {
  getSuppliers: () => http.get<Supplier[]>('/api/v1/inventory/suppliers'),
  createSupplier: (dto: UpsertSupplierDto) => http.post<Supplier>('/api/v1/inventory/suppliers', dto),
  updateSupplier: (supplierId: string, dto: UpdateSupplierDto) =>
    http.patch<Supplier>(`/api/v1/inventory/suppliers/${supplierId}`, dto),
  deleteSupplier: (supplierId: string) => http.delete<void>(`/api/v1/inventory/suppliers/${supplierId}`),

  getEntries: (itemId?: string) =>
    http.get<InventoryEntry[]>('/api/v1/inventory/entries', { params: itemId ? { itemId } : undefined }),
  createEntry: (dto: CreateEntryDto) => http.post<InventoryEntry>('/api/v1/inventory/entries', dto),
};
