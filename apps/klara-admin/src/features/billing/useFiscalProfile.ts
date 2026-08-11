import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { billingConfigApi } from '@klara/api-client';
import type { UpsertFiscalProfileDto } from '@klara/api-client';
import { queryKeys } from '../../lib/queryKeys';

export function useFiscalProfile() {
  return useQuery({ queryKey: queryKeys.billing.fiscalProfile(), queryFn: billingConfigApi.getFiscalProfile });
}

export function useUpsertFiscalProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpsertFiscalProfileDto) => billingConfigApi.upsertFiscalProfile(dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.billing.fiscalProfile() }),
  });
}
