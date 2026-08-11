import { http } from './http';
import type {
  AddPurchaseInvoicePaymentDto,
  CreateMinorExpenseDto,
  CreatePurchaseInvoiceDto,
  CreatePurchaseOrderDto,
  MinorExpense,
  MinorExpenseCategory,
  PurchaseInvoice,
  PurchaseOrder,
} from './types/purchasing.types';

export const purchasingApi = {
  getOrders: () => http.get<PurchaseOrder[]>('/api/v1/purchasing/orders'),
  getOrderById: (id: string) => http.get<PurchaseOrder>(`/api/v1/purchasing/orders/${id}`),
  createOrder: (dto: CreatePurchaseOrderDto) => http.post<PurchaseOrder>('/api/v1/purchasing/orders', dto),
  issueOrder: (id: string) => http.post<void>(`/api/v1/purchasing/orders/${id}/issue`),
  cancelOrder: (id: string) => http.post<void>(`/api/v1/purchasing/orders/${id}/cancel`),

  getInvoices: () => http.get<PurchaseInvoice[]>('/api/v1/purchasing/invoices'),
  getInvoiceById: (id: string) => http.get<PurchaseInvoice>(`/api/v1/purchasing/invoices/${id}`),
  createInvoice: (dto: CreatePurchaseInvoiceDto) => http.post<PurchaseInvoice>('/api/v1/purchasing/invoices', dto),
  receiveInvoice: (id: string) => http.post<void>(`/api/v1/purchasing/invoices/${id}/receive`),
  addInvoicePayment: (id: string, dto: AddPurchaseInvoicePaymentDto) =>
    http.post<PurchaseInvoice>(`/api/v1/purchasing/invoices/${id}/payments`, dto),
  voidInvoice: (id: string) => http.post<void>(`/api/v1/purchasing/invoices/${id}/void`),

  getMinorExpenseCategories: () => http.get<MinorExpenseCategory[]>('/api/v1/purchasing/minor-expenses/categories'),
  getMinorExpenses: () => http.get<MinorExpense[]>('/api/v1/purchasing/minor-expenses'),
  createMinorExpense: (dto: CreateMinorExpenseDto) => http.post<MinorExpense>('/api/v1/purchasing/minor-expenses', dto),
  issueMinorExpense: (id: string) => http.post<void>(`/api/v1/purchasing/minor-expenses/${id}/issue`),
  voidMinorExpense: (id: string) => http.post<void>(`/api/v1/purchasing/minor-expenses/${id}/void`),
};
