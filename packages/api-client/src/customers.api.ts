import { http } from './http';
import type { Customer, CustomerSearchResult, CreateCustomerDto } from './types/customer.types';

export const customersApi = {
  search: (q: string, limit = 10) =>
    http.get<CustomerSearchResult[]>('/api/v1/customers/search', { params: { q, limit } }),

  getById: (id: string) => http.get<Customer>(`/api/v1/customers/${id}`),

  create: (dto: CreateCustomerDto) => http.post<Customer>('/api/v1/customers', dto),

  update: (id: string, dto: Partial<CreateCustomerDto>) => http.patch<Customer>(`/api/v1/customers/${id}`, dto),
};
