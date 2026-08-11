export type PurchaseOrderStatus = 'draft' | 'issued' | 'invoiced' | 'canceled';
export type PurchaseInvoiceStatus = 'draft' | 'received' | 'paid' | 'voided';
export type MinorExpenseStatus = 'draft' | 'issued' | 'voided';

export interface PurchaseOrderItem {
  purchaseOrderItemId: string;
  itemId: string;
  itemName: string;
  quantity: number;
  unitCost: number;
}

export interface PurchaseOrder {
  purchaseOrderId: string;
  supplierId: string;
  supplierName: string;
  status: PurchaseOrderStatus;
  orderDate: string;
  expectedDate: string | null;
  notes: string | null;
  total: number;
  items: PurchaseOrderItem[];
  createdAt: string;
}

export interface PurchaseOrderItemInput {
  itemId: string;
  quantity: number;
  unitCost: number;
}

export interface CreatePurchaseOrderDto {
  supplierId: string;
  expectedDate?: string | null;
  notes?: string | null;
  items: PurchaseOrderItemInput[];
}

export interface PurchaseInvoiceItem {
  purchaseInvoiceItemId: string;
  itemId: string;
  itemName: string;
  quantity: number;
  unitCost: number;
  taxAmount: number;
}

export interface PurchaseInvoicePayment {
  purchaseInvoicePaymentId: string;
  amount: number;
  method: string;
  reference: string | null;
  paidAt: string;
}

export interface PurchaseInvoice {
  purchaseInvoiceId: string;
  supplierId: string;
  supplierName: string;
  purchaseOrderId: string | null;
  status: PurchaseInvoiceStatus;
  supplierNcf: string | null;
  invoiceDate: string;
  subtotal: number;
  taxAmount: number;
  isrRetention: number;
  itbisRetention: number;
  total: number;
  netPayable: number;
  paidAmount: number;
  balance: number;
  notes: string | null;
  items: PurchaseInvoiceItem[];
  payments: PurchaseInvoicePayment[];
  createdAt: string;
}

export interface PurchaseInvoiceItemInput {
  itemId: string;
  quantity: number;
  unitCost: number;
  taxAmount: number;
}

export interface CreatePurchaseInvoiceDto {
  supplierId: string;
  purchaseOrderId?: string | null;
  supplierNcf?: string | null;
  invoiceDate?: string | null;
  isrRetention: number;
  itbisRetention: number;
  notes?: string | null;
  items: PurchaseInvoiceItemInput[];
}

export interface AddPurchaseInvoicePaymentDto {
  amount: number;
  method: string;
  reference?: string | null;
}

export interface MinorExpenseCategory {
  minorExpenseCategoryId: string;
  name: string;
}

export interface MinorExpense {
  minorExpenseId: string;
  categoryId: string | null;
  categoryName: string | null;
  description: string;
  amount: number;
  status: MinorExpenseStatus;
  manualNcf: string | null;
  expenseDate: string;
  notes: string | null;
  createdAt: string;
}

export interface CreateMinorExpenseDto {
  categoryId?: string | null;
  description: string;
  amount: number;
  manualNcf?: string | null;
  expenseDate?: string | null;
  notes?: string | null;
}
