import { http } from './http';
import type { TenantConfig } from './types/tenant.types';

export const tenantApi = {
  getConfig: () => http.get<TenantConfig>('/api/v1/tenant/config'),
};
