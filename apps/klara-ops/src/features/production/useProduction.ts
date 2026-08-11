import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { operationsApi } from '@klara/api-client';
import type { AdvanceStageDto, QualityCheckDto } from '@klara/api-client';
import { queryKeys } from '../../lib/queryKeys';

export function useProductionBoard(branchId: string) {
  return useQuery({
    queryKey: queryKeys.production.board(branchId),
    queryFn: () => operationsApi.getBoard(branchId),
    refetchInterval: 30_000,
    enabled: !!branchId,
  });
}

export function useProductionHistory(itemId: string | null) {
  return useQuery({
    queryKey: ['production', 'history', itemId],
    queryFn: () => operationsApi.getHistory(itemId as string),
    enabled: !!itemId,
  });
}

export function useProductionActions(branchId: string) {
  const queryClient = useQueryClient();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: queryKeys.production.board(branchId) });

  const advanceStage = useMutation({
    mutationFn: ({ itemId, dto }: { itemId: string; dto: AdvanceStageDto }) => operationsApi.advanceStage(itemId, dto),
    onSuccess: invalidate,
  });

  const qualityCheck = useMutation({
    mutationFn: ({ itemId, dto }: { itemId: string; dto: QualityCheckDto }) => operationsApi.qualityCheck(itemId, dto),
    onSuccess: invalidate,
  });

  return { advanceStage, qualityCheck };
}
