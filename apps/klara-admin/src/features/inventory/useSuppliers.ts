import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { inventoryApi } from '@klara/api-client';
import type { UpdateSupplierDto, UpsertSupplierDto } from '@klara/api-client';
import { queryKeys } from '../../lib/queryKeys';

export function useSuppliers() {
  return useQuery({ queryKey: queryKeys.inventory.suppliers(), queryFn: inventoryApi.getSuppliers });
}

export function useCreateSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpsertSupplierDto) => inventoryApi.createSupplier(dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.inventory.suppliers() }),
  });
}

export function useUpdateSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateSupplierDto }) => inventoryApi.updateSupplier(id, dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.inventory.suppliers() }),
  });
}

export function useDeleteSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => inventoryApi.deleteSupplier(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.inventory.suppliers() }),
  });
}
