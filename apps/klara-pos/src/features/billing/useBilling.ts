import { useMutation, useQueryClient } from '@tanstack/react-query';
import { billingApi } from '@klara/api-client';
import type { BillingDocumentItemInput } from '@klara/api-client';
import { usePosStore } from '../../stores/pos.store';

interface CheckoutInput {
  customerName?: string | null;
  customerPhone?: string | null;
  items: BillingDocumentItemInput[];
  fiscalSeriesId?: string;
  paymentMethodId?: string;
  amount: number;
}

// El módulo de Orders todavía no existe en el backend (ver plan de la Etapa 3),
// así que el checkout del POS crea el documento de facturación directamente
// desde el carrito: draft -> emitir (consume NCF si se eligió serie, descuenta
// stock) -> pagar, en una sola acción. Cuando exista Orders, este hook pasa a
// recibir un orderId ya confirmado en vez del carrito crudo.
export function useBilling() {
  const queryClient = useQueryClient();
  const clear = usePosStore(s => s.clear);

  const checkout = useMutation({
    mutationFn: async (input: CheckoutInput) => {
      const draft = await billingApi.createDocument({
        documentKind: 'invoice',
        customerName: input.customerName,
        customerPhone: input.customerPhone,
        items: input.items,
      });

      const issued = await billingApi.emitDocument(draft.billingDocumentId, {
        fiscalSeriesId: input.fiscalSeriesId || null,
      });

      return billingApi.addPayment(issued.billingDocumentId, {
        amount: input.amount,
        paymentMethodId: input.paymentMethodId || null,
      });
    },
    onSuccess: () => {
      clear();
      queryClient.invalidateQueries({ queryKey: ['catalog', 'items'] });
    },
  });

  return { checkout };
}
