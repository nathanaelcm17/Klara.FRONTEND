import { http } from './http';
import type {
  CreateFiscalSeriesDto,
  FiscalDocumentType,
  FiscalProfile,
  FiscalSeries,
  PaymentMethodConfig,
  Tax,
  UpdateFiscalSeriesDto,
  UpdatePaymentMethodDto,
  UpdateTaxDto,
  UpsertFiscalProfileDto,
  UpsertPaymentMethodDto,
  UpsertTaxDto,
} from './types/billing.types';

export const billingConfigApi = {
  getTaxes: () => http.get<Tax[]>('/api/v1/billing-config/taxes'),
  createTax: (dto: UpsertTaxDto) => http.post<Tax>('/api/v1/billing-config/taxes', dto),
  updateTax: (id: string, dto: UpdateTaxDto) => http.patch<Tax>(`/api/v1/billing-config/taxes/${id}`, dto),

  getPaymentMethods: () => http.get<PaymentMethodConfig[]>('/api/v1/billing-config/payment-methods'),
  createPaymentMethod: (dto: UpsertPaymentMethodDto) => http.post<PaymentMethodConfig>('/api/v1/billing-config/payment-methods', dto),
  updatePaymentMethod: (id: string, dto: UpdatePaymentMethodDto) => http.patch<PaymentMethodConfig>(`/api/v1/billing-config/payment-methods/${id}`, dto),

  getFiscalProfile: () => http.get<FiscalProfile | null>('/api/v1/billing-config/fiscal-profile'),
  upsertFiscalProfile: (dto: UpsertFiscalProfileDto) => http.put<FiscalProfile>('/api/v1/billing-config/fiscal-profile', dto),

  getDocumentTypes: () => http.get<FiscalDocumentType[]>('/api/v1/billing-config/document-types'),

  getSeries: () => http.get<FiscalSeries[]>('/api/v1/billing-config/series'),
  createSeries: (dto: CreateFiscalSeriesDto) => http.post<FiscalSeries>('/api/v1/billing-config/series', dto),
  updateSeries: (id: string, dto: UpdateFiscalSeriesDto) => http.patch<FiscalSeries>(`/api/v1/billing-config/series/${id}`, dto),
};
