import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { billingConfigApi } from '@klara/api-client';
import type { UpdateTaxDto, UpsertTaxDto } from '@klara/api-client';
import { queryKeys } from '../../lib/queryKeys';

export function useTaxes() {
  return useQuery({ queryKey: queryKeys.billing.taxes(), queryFn: billingConfigApi.getTaxes });
}

export function useCreateTax() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpsertTaxDto) => billingConfigApi.createTax(dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.billing.taxes() }),
  });
}

export function useUpdateTax() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateTaxDto }) => billingConfigApi.updateTax(id, dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.billing.taxes() }),
  });
}
