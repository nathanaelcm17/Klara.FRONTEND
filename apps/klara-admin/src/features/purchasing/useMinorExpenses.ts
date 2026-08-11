import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { purchasingApi } from '@klara/api-client';
import type { CreateMinorExpenseDto } from '@klara/api-client';
import { queryKeys } from '../../lib/queryKeys';

export function useMinorExpenseCategories() {
  return useQuery({ queryKey: queryKeys.purchasing.minorExpenseCategories(), queryFn: purchasingApi.getMinorExpenseCategories });
}

export function useMinorExpenses() {
  return useQuery({ queryKey: queryKeys.purchasing.minorExpenses(), queryFn: purchasingApi.getMinorExpenses });
}

export function useCreateMinorExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateMinorExpenseDto) => purchasingApi.createMinorExpense(dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.purchasing.minorExpenses() }),
  });
}

export function useIssueMinorExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => purchasingApi.issueMinorExpense(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.purchasing.minorExpenses() }),
  });
}

export function useVoidMinorExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => purchasingApi.voidMinorExpense(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.purchasing.minorExpenses() }),
  });
}
