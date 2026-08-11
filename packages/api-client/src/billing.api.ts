import { http } from './http';
import type {
  AddBillingDocumentPaymentDto,
  BillingDocument,
  CreateBillingDocumentDto,
  CreateCreditNoteDto,
  EmitBillingDocumentDto,
} from './types/billing.types';

export const billingApi = {
  getDocuments: () => http.get<BillingDocument[]>('/api/v1/billing/documents'),
  getDocumentById: (id: string) => http.get<BillingDocument>(`/api/v1/billing/documents/${id}`),
  createDocument: (dto: CreateBillingDocumentDto) => http.post<BillingDocument>('/api/v1/billing/documents', dto),
  emitDocument: (id: string, dto: EmitBillingDocumentDto) => http.post<BillingDocument>(`/api/v1/billing/documents/${id}/emit`, dto),
  addPayment: (id: string, dto: AddBillingDocumentPaymentDto) => http.post<BillingDocument>(`/api/v1/billing/documents/${id}/payments`, dto),
  voidDocument: (id: string, reason?: string) => http.post<BillingDocument>(`/api/v1/billing/documents/${id}/void`, { reason }),
  createCreditNote: (id: string, dto: CreateCreditNoteDto) => http.post<BillingDocument>(`/api/v1/billing/documents/${id}/credit-notes`, dto),
};
