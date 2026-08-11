import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { catalogApi } from '@klara/api-client';
import type { UpdateCategoryDto, UpsertCategoryDto } from '@klara/api-client';
import { queryKeys } from '../../lib/queryKeys';

export function useCategories() {
  return useQuery({ queryKey: queryKeys.catalog.categories(), queryFn: catalogApi.getCategories });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpsertCategoryDto) => catalogApi.createCategory(dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.catalog.categories() }),
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateCategoryDto }) => catalogApi.updateCategory(id, dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.catalog.categories() }),
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => catalogApi.deleteCategory(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.catalog.categories() }),
  });
}
