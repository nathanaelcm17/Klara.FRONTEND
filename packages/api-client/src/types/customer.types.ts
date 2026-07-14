export interface Customer {
  customerId: string;
  fullName: string;
  phone: string;
  email?: string;
  address?: string;
  extensions: Record<string, unknown>;
  createdAt: string;
}

export interface CustomerSearchResult {
  customerId: string;
  fullName: string;
  phone: string;
  lastOrderAt?: string;
}

export interface CreateCustomerDto {
  fullName: string;
  phone: string;
  email?: string;
  address?: string;
  extensions?: Record<string, unknown>;
}
