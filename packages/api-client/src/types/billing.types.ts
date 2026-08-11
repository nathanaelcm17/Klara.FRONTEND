export type BillingDocumentKind = 'invoice' | 'credit_note' | 'debit_note' | 'receipt';
export type BillingDocumentStatus = 'draft' | 'issued' | 'paid' | 'voided';

export interface Tax {
  taxId: string;
  name: string;
  rate: number;
  isDefault: boolean;
  isExempt: boolean;
  sortOrder: number;
}

export interface UpsertTaxDto {
  name: string;
  rate: number;
  isDefault: boolean;
  isExempt: boolean;
  sortOrder?: number;
}

export interface UpdateTaxDto extends UpsertTaxDto {
  isActive: boolean;
}

export interface PaymentMethodConfig {
  paymentMethodId: string;
  code: string;
  name: string;
  requiresReference: boolean;
  sortOrder: number;
}

export interface UpsertPaymentMethodDto {
  code: string;
  name: string;
  requiresReference: boolean;
  sortOrder?: number;
}

export interface UpdatePaymentMethodDto extends UpsertPaymentMethodDto {
  isActive: boolean;
}

export interface FiscalProfile {
  fiscalProfileId: string;
  legalName: string;
  taxIdNumber: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  logoUrl: string | null;
  invoiceFooter: string | null;
  voidWindowDays: number;
}

export interface UpsertFiscalProfileDto {
  legalName: string;
  taxIdNumber?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  invoiceFooter?: string | null;
  voidWindowDays: number;
}

export interface FiscalDocumentType {
  fiscalDocumentTypeId: string;
  code: string;
  label: string;
  documentKind: BillingDocumentKind;
  isFiscal: boolean;
}

export interface FiscalSeries {
  fiscalSeriesId: string;
  fiscalDocumentTypeId: string;
  documentTypeCode: string;
  documentTypeLabel: string;
  prefix: string;
  padding: number;
  sequenceFrom: number;
  sequenceTo: number;
  currentSequence: number;
  remaining: number;
  expiresAt: string | null;
  isActive: boolean;
  isDefault: boolean;
  createdAt: string;
}

export interface CreateFiscalSeriesDto {
  fiscalDocumentTypeId: string;
  prefix: string;
  padding: number;
  sequenceFrom: number;
  sequenceTo: number;
  expiresAt?: string | null;
  isDefault: boolean;
}

export interface UpdateFiscalSeriesDto {
  expiresAt?: string | null;
  isActive: boolean;
  isDefault: boolean;
}

export interface BillingDocumentItem {
  billingDocumentItemId: string;
  itemId: string | null;
  description: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxId: string | null;
  taxAmount: number;
  lineTotal: number;
}

export interface BillingDocumentPayment {
  billingDocumentPaymentId: string;
  paymentMethodId: string | null;
  paymentMethodName: string | null;
  amount: number;
  reference: string | null;
  paidAt: string;
}

export interface BillingDocument {
  billingDocumentId: string;
  documentKind: BillingDocumentKind;
  documentNumber: string;
  status: BillingDocumentStatus;
  fiscalSeriesId: string | null;
  ncf: string | null;
  isFiscal: boolean;
  relatedDocumentId: string | null;
  customerName: string | null;
  customerDocument: string | null;
  customerPhone: string | null;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  paidAmount: number;
  balance: number;
  notes: string | null;
  items: BillingDocumentItem[];
  payments: BillingDocumentPayment[];
  issuedAt: string | null;
  voidedAt: string | null;
  voidReason: string | null;
  createdAt: string;
}

export interface BillingDocumentItemInput {
  itemId?: string | null;
  description: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxId?: string | null;
}

export interface CreateBillingDocumentDto {
  documentKind: 'invoice' | 'receipt';
  customerName?: string | null;
  customerDocument?: string | null;
  customerPhone?: string | null;
  notes?: string | null;
  items: BillingDocumentItemInput[];
}

export interface EmitBillingDocumentDto {
  fiscalSeriesId?: string | null;
}

export interface AddBillingDocumentPaymentDto {
  amount: number;
  paymentMethodId?: string | null;
  reference?: string | null;
}

export interface CreateCreditNoteDto {
  notes?: string | null;
  items: BillingDocumentItemInput[];
}
