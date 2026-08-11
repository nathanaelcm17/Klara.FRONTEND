import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { billingConfigApi } from '@klara/api-client';
import type { CreateFiscalSeriesDto, UpdateFiscalSeriesDto } from '@klara/api-client';
import { queryKeys } from '../../lib/queryKeys';

export function useDocumentTypes() {
  return useQuery({ queryKey: queryKeys.billing.documentTypes(), queryFn: billingConfigApi.getDocumentTypes });
}

export function useFiscalSeries() {
  return useQuery({ queryKey: queryKeys.billing.series(), queryFn: billingConfigApi.getSeries });
}

export function useCreateFiscalSeries() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateFiscalSeriesDto) => billingConfigApi.createSeries(dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.billing.series() }),
  });
}

export function useUpdateFiscalSeries() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateFiscalSeriesDto }) => billingConfigApi.updateSeries(id, dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.billing.series() }),
  });
}
