import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { billingApi } from '@klara/api-client';
import type { AddBillingDocumentPaymentDto, CreateBillingDocumentDto, CreateCreditNoteDto, EmitBillingDocumentDto } from '@klara/api-client';
import { queryKeys } from '../../lib/queryKeys';

export function useBillingDocuments() {
  return useQuery({ queryKey: queryKeys.billing.documents(), queryFn: billingApi.getDocuments });
}

function invalidateAll(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: queryKeys.billing.documents() });
  qc.invalidateQueries({ queryKey: ['catalog', 'items'] });
  qc.invalidateQueries({ queryKey: queryKeys.billing.series() });
}

export function useCreateBillingDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateBillingDocumentDto) => billingApi.createDocument(dto),
    onSuccess: () => invalidateAll(qc),
  });
}

export function useEmitBillingDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: EmitBillingDocumentDto }) => billingApi.emitDocument(id, dto),
    onSuccess: () => invalidateAll(qc),
  });
}

export function useAddBillingDocumentPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AddBillingDocumentPaymentDto }) => billingApi.addPayment(id, dto),
    onSuccess: () => invalidateAll(qc),
  });
}

export function useVoidBillingDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) => billingApi.voidDocument(id, reason),
    onSuccess: () => invalidateAll(qc),
  });
}

export function useCreateCreditNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: CreateCreditNoteDto }) => billingApi.createCreditNote(id, dto),
    onSuccess: () => invalidateAll(qc),
  });
}
