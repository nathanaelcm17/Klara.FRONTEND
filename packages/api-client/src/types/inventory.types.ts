export interface Supplier {
  supplierId: string;
  name: string;
  documentType?: string | null;
  documentNumber?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  isActive: boolean;
}

export interface UpsertSupplierDto {
  name: string;
  documentType?: string | null;
  documentNumber?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
}

export interface UpdateSupplierDto extends UpsertSupplierDto {
  isActive: boolean;
}

export interface InventoryEntry {
  entryId: string;
  itemId: string;
  itemName: string;
  supplierId: string | null;
  supplierName: string | null;
  quantity: number;
  unitCost: number;
  entryDate: string;
  reference?: string | null;
  lotNumber?: string | null;
  expDate?: string | null;
  notes?: string | null;
  createdAt: string;
}

export interface CreateEntryDto {
  itemId: string;
  supplierId?: string | null;
  quantity: number;
  unitCost: number;
  entryDate?: string | null;
  reference?: string | null;
  lotNumber?: string | null;
  expDate?: string | null;
  notes?: string | null;
}
