import { useState } from 'react';
import { Button, Modal, Select, Input, klaraToast, formatDOP } from '@klara/ui';
import type { Order, PaymentMethod } from '@klara/api-client';
import { useConfigStore } from '../../stores/config.store';
import { NcfSelector } from './NcfSelector';
import { useBilling } from './useBilling';

interface PaymentModalProps {
  open: boolean;
  order: Order;
  onClose: () => void;
  onDone: () => void;
}

const METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'cash', label: 'Efectivo' },
  { value: 'card', label: 'Tarjeta' },
  { value: 'transfer', label: 'Transferencia' },
];

export function PaymentModal({ open, order, onClose, onDone }: PaymentModalProps) {
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [ncfType, setNcfType] = useState('');
  const [amountTendered, setAmountTendered] = useState(order.total);
  const { pay } = useBilling();
  const showDiscountField = useConfigStore(s => s.hasFeature('showDiscountField'));

  function handlePay() {
    pay.mutate(
      { orderId: order.orderId, method, amountTendered, ncfType: ncfType || undefined },
      {
        onSuccess: invoice => {
          klaraToast.success(`Pago registrado. Cambio: ${formatDOP(invoice.change)}`);
          onDone();
        },
        onError: (err: Error) => klaraToast.error(err.message),
      }
    );
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Cobrar orden"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button loading={pay.isPending} onClick={handlePay}>
            Cobrar {formatDOP(order.total)}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="text-heading text-slate-950">Total: {formatDOP(order.total)}</p>
        <Select
          label="Método de pago"
          value={method}
          onChange={e => setMethod(e.target.value as PaymentMethod)}
          options={METHODS}
        />
        <NcfSelector value={ncfType} onChange={setNcfType} />
        <Input
          label="Monto recibido"
          type="number"
          value={amountTendered}
          onChange={e => setAmountTendered(Number(e.target.value))}
        />
        {showDiscountField && <Input label="Descuento (opcional)" type="number" placeholder="0.00" />}
      </div>
    </Modal>
  );
}
