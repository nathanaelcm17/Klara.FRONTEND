import { useState } from 'react';
import { Button, Modal, klaraToast, formatDOP } from '@klara/ui';
import type { Order } from '@klara/api-client';
import { usePosStore } from '../../stores/pos.store';
import { useOrder } from './useOrder';
import { PaymentModal } from '../billing/PaymentModal';

interface ConfirmOrderModalProps {
  open: boolean;
  onClose: () => void;
}

export function ConfirmOrderModal({ open, onClose }: ConfirmOrderModalProps) {
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const customer = usePosStore(s => s.selectedCustomer);
  const orderLines = usePosStore(s => s.orderLines);
  const priority = usePosStore(s => s.priority);
  const promisedAt = usePosStore(s => s.promisedAt);
  const getTotal = usePosStore(s => s.getTotal);
  const { createAndConfirm } = useOrder();

  function handleConfirm() {
    if (!customer) return;
    createAndConfirm.mutate(
      {
        customerId: customer.customerId,
        priority,
        promisedAt: promisedAt ? promisedAt.toISOString() : null,
        lines: orderLines.map(l => ({ itemId: l.itemId, quantity: l.quantity, extensions: l.extensions })),
      },
      {
        onSuccess: order => {
          klaraToast.success('Orden confirmada');
          setConfirmedOrder(order);
          onClose();
        },
        onError: (err: Error) => klaraToast.error(err.message),
      }
    );
  }

  if (confirmedOrder) {
    return (
      <PaymentModal
        open
        order={confirmedOrder}
        onClose={() => setConfirmedOrder(null)}
        onDone={() => setConfirmedOrder(null)}
      />
    );
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Confirmar orden"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button loading={createAndConfirm.isPending} onClick={handleConfirm}>
            Confirmar
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-2 text-body">
        <p>
          Cliente: <span className="font-semibold">{customer?.fullName}</span>
        </p>
        <p>Ítems: {orderLines.length}</p>
        <p className="text-heading text-slate-950">Total: {formatDOP(getTotal())}</p>
      </div>
    </Modal>
  );
}
