import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { inventoryApi } from '@klara/api-client';
import type { CreateEntryDto } from '@klara/api-client';
import { queryKeys } from '../../lib/queryKeys';

export function useEntries(itemId?: string) {
  return useQuery({ queryKey: queryKeys.inventory.entries(itemId), queryFn: () => inventoryApi.getEntries(itemId) });
}

export function useCreateEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateEntryDto) => inventoryApi.createEntry(dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['inventory', 'entries'] });
      qc.invalidateQueries({ queryKey: ['catalog', 'items'] });
    },
  });
}
