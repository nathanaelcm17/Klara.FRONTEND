import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { billingConfigApi } from '@klara/api-client';
import type { UpdatePaymentMethodDto, UpsertPaymentMethodDto } from '@klara/api-client';
import { queryKeys } from '../../lib/queryKeys';

export function usePaymentMethods() {
  return useQuery({ queryKey: queryKeys.billing.paymentMethods(), queryFn: billingConfigApi.getPaymentMethods });
}

export function useCreatePaymentMethod() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpsertPaymentMethodDto) => billingConfigApi.createPaymentMethod(dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.billing.paymentMethods() }),
  });
}

export function useUpdatePaymentMethod() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdatePaymentMethodDto }) => billingConfigApi.updatePaymentMethod(id, dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.billing.paymentMethods() }),
  });
}
