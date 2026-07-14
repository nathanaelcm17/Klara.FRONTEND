export type PaymentMethod = 'cash' | 'card' | 'transfer';

export interface NcfType {
  ncfType: string;
  label: string;
}

export interface PaymentDto {
  orderId: string;
  method: PaymentMethod;
  amountTendered: number;
  ncfType?: string;
  denominations?: Record<string, number>;
}

export interface Invoice {
  invoiceId: string;
  orderId: string;
  ncf: string | null;
  total: number;
  change: number;
  paidAt: string;
}
