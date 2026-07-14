import { http } from './http';
import type { CreateOrderDto, Order } from './types/order.types';

export const ordersApi = {
  list: (filters: Record<string, unknown> = {}) => http.get<Order[]>('/api/v1/orders', { params: filters }),

  getById: (id: string) => http.get<Order>(`/api/v1/orders/${id}`),

  create: (dto: CreateOrderDto) => http.post<Order>('/api/v1/orders', dto),

  confirm: (id: string) => http.post<Order>(`/api/v1/orders/${id}/confirm`),
};
