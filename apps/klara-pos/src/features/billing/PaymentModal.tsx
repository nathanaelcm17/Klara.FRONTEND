import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button, Modal, Select, Input, klaraToast, formatDOP } from '@klara/ui';
import { billingConfigApi } from '@klara/api-client';
import { usePosStore } from '../../stores/pos.store';
import { NcfSelector } from './NcfSelector';
import { useBilling } from './useBilling';
import { handleFormMutationError } from '../../lib/formError';

interface PaymentModalProps {
  open: boolean;
  onClose: () => void;
  onDone: () => void;
}

export function PaymentModal({ open, onClose, onDone }: PaymentModalProps) {
  const customer = usePosStore(s => s.selectedCustomer);
  const orderLines = usePosStore(s => s.orderLines);
  const getTotal = usePosStore(s => s.getTotal);

  const [paymentMethodId, setPaymentMethodId] = useState('');
  const [fiscalSeriesId, setFiscalSeriesId] = useState('');
  const [amountTendered, setAmountTendered] = useState(getTotal());

  const { data: paymentMethods } = useQuery({ queryKey: ['billing-config', 'payment-methods'], queryFn: billingConfigApi.getPaymentMethods });
  const { checkout } = useBilling();

  const total = getTotal();
  const change = Math.max(0, amountTendered - total);

  function handlePay() {
    checkout.mutate(
      {
        customerName: customer?.fullName,
        customerPhone: customer?.phone,
        items: orderLines.map(l => ({ description: l.itemName, quantity: l.quantity, unitPrice: l.unitPrice, discountAmount: 0, itemId: l.itemId })),
        fiscalSeriesId,
        paymentMethodId,
        amount: total,
      },
      {
        onSuccess: doc => {
          klaraToast.success(doc.ncf ? `Cobrado — NCF ${doc.ncf}. Cambio: ${formatDOP(change)}` : `Cobrado. Cambio: ${formatDOP(change)}`);
          onDone();
        },
        onError: err => handleFormMutationError(err),
      }
    );
  }

  const methodOptions = (paymentMethods ?? []).map(m => ({ value: m.paymentMethodId, label: m.name }));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Cobrar"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button loading={checkout.isPending} disabled={!paymentMethodId} onClick={handlePay}>
            Cobrar {formatDOP(total)}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="text-heading text-slate-950">Total: {formatDOP(total)}</p>
        <Select label="Método de pago" placeholder="Selecciona..." value={paymentMethodId} onChange={e => setPaymentMethodId(e.target.value)} options={methodOptions} />
        <NcfSelector value={fiscalSeriesId} onChange={setFiscalSeriesId} />
        <Input label="Monto recibido" type="number" value={amountTendered} onChange={e => setAmountTendered(Number(e.target.value))} />
        {amountTendered > total && <p className="text-body text-slate-500">Cambio: {formatDOP(change)}</p>}
      </div>
    </Modal>
  );
}
