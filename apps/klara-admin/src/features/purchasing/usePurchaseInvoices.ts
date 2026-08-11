import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { purchasingApi } from '@klara/api-client';
import type { AddPurchaseInvoicePaymentDto, CreatePurchaseInvoiceDto } from '@klara/api-client';
import { queryKeys } from '../../lib/queryKeys';

export function usePurchaseInvoices() {
  return useQuery({ queryKey: queryKeys.purchasing.invoices(), queryFn: purchasingApi.getInvoices });
}

export function useCreatePurchaseInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreatePurchaseInvoiceDto) => purchasingApi.createInvoice(dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.purchasing.invoices() }),
  });
}

export function useReceivePurchaseInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => purchasingApi.receiveInvoice(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.purchasing.invoices() });
      qc.invalidateQueries({ queryKey: ['catalog', 'items'] });
      qc.invalidateQueries({ queryKey: ['inventory', 'entries'] });
    },
  });
}

export function useAddPurchaseInvoicePayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AddPurchaseInvoicePaymentDto }) => purchasingApi.addInvoicePayment(id, dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.purchasing.invoices() }),
  });
}

export function useVoidPurchaseInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => purchasingApi.voidInvoice(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.purchasing.invoices() });
      qc.invalidateQueries({ queryKey: ['catalog', 'items'] });
    },
  });
}
