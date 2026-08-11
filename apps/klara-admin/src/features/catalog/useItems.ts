import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { catalogApi } from '@klara/api-client';
import type { UpdateItemDto, UpsertItemDto } from '@klara/api-client';
import { queryKeys } from '../../lib/queryKeys';

export function useItems(categoryId?: string) {
  return useQuery({
    queryKey: queryKeys.catalog.items(categoryId),
    queryFn: () => catalogApi.getItems(categoryId),
  });
}

export function useCreateItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpsertItemDto) => catalogApi.createItem(dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['catalog', 'items'] }),
  });
}

export function useUpdateItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateItemDto }) => catalogApi.updateItem(id, dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['catalog', 'items'] }),
  });
}

export function useDeleteItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => catalogApi.deleteItem(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['catalog', 'items'] }),
  });
}
