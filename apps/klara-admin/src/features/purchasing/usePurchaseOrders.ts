import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { purchasingApi } from '@klara/api-client';
import type { CreatePurchaseOrderDto } from '@klara/api-client';
import { queryKeys } from '../../lib/queryKeys';

export function usePurchaseOrders() {
  return useQuery({ queryKey: queryKeys.purchasing.orders(), queryFn: purchasingApi.getOrders });
}

export function useCreatePurchaseOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreatePurchaseOrderDto) => purchasingApi.createOrder(dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.purchasing.orders() }),
  });
}

export function useIssuePurchaseOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => purchasingApi.issueOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.purchasing.orders() }),
  });
}

export function useCancelPurchaseOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => purchasingApi.cancelOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.purchasing.orders() }),
  });
}

export function useConvertPurchaseOrderToInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (order: import('@klara/api-client').PurchaseOrder) =>
      purchasingApi.createInvoice({
        supplierId: order.supplierId,
        purchaseOrderId: order.purchaseOrderId,
        isrRetention: 0,
        itbisRetention: 0,
        items: order.items.map(i => ({ itemId: i.itemId, quantity: i.quantity, unitCost: i.unitCost, taxAmount: 0 })),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.purchasing.orders() });
      qc.invalidateQueries({ queryKey: queryKeys.purchasing.invoices() });
    },
  });
}
