import { useMutation } from '@tanstack/react-query';
import { billingApi } from '@klara/api-client';
import type { PaymentDto } from '@klara/api-client';

export function useBilling() {
  const pay = useMutation({
    mutationFn: (dto: PaymentDto) => billingApi.pay(dto),
  });

  return { pay };
}
