import { http } from './http';
import type { Invoice, NcfType, PaymentDto } from './types/billing.types';

export const billingApi = {
  getNcfTypes: () => http.get<NcfType[]>('/api/v1/billing/ncf-types'),

  pay: (dto: PaymentDto) => http.post<Invoice>('/api/v1/billing/pay', dto),
};
