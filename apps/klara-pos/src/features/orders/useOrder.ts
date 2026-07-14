import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ordersApi } from '@klara/api-client';
import type { CreateOrderDto } from '@klara/api-client';
import { usePosStore } from '../../stores/pos.store';
import { queryKeys } from '../../lib/queryKeys';

export function useOrder() {
  const queryClient = useQueryClient();
  const clear = usePosStore(s => s.clear);

  const createAndConfirm = useMutation({
    mutationFn: async (dto: CreateOrderDto) => {
      const order = await ordersApi.create(dto);
      return ordersApi.confirm(order.orderId);
    },
    onSuccess: () => {
      clear();
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.list({}) });
    },
  });

  return { createAndConfirm };
}
