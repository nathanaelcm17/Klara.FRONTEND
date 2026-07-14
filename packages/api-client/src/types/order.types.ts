export interface OrderLine {
  lineId: string;
  itemId: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  extensions: Record<string, unknown>;
}

export type OrderPriority = 'normal' | 'express' | 'same_day';

export interface CreateOrderDto {
  customerId: string;
  priority: OrderPriority;
  promisedAt: string | null;
  lines: Array<Pick<OrderLine, 'itemId' | 'quantity' | 'extensions'>>;
  extensions?: Record<string, unknown>;
}

export interface Order {
  orderId: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  status: string;
  priority: OrderPriority;
  promisedAt: string | null;
  subtotal: number;
  itbis: number;
  total: number;
  lines: OrderLine[];
  createdAt: string;
}
