import { useState } from 'react';
import { Button, Modal, formatDOP } from '@klara/ui';
import { usePosStore } from '../../stores/pos.store';
import { PaymentModal } from '../billing/PaymentModal';

interface ConfirmOrderModalProps {
  open: boolean;
  onClose: () => void;
}

// El módulo de Orders todavía no existe en el backend — "confirmar" aquí solo
// pasa al paso de cobro, que crea el documento de facturación directamente
// desde el carrito (ver useBilling.ts). Cuando exista Orders, este paso
// pasará a confirmar la orden en el backend antes de cobrar.
export function ConfirmOrderModal({ open, onClose }: ConfirmOrderModalProps) {
  const [showPayment, setShowPayment] = useState(false);
  const customer = usePosStore(s => s.selectedCustomer);
  const orderLines = usePosStore(s => s.orderLines);
  const getTotal = usePosStore(s => s.getTotal);

  function handleDone() {
    setShowPayment(false);
    onClose();
  }

  if (showPayment) {
    return <PaymentModal open onClose={() => setShowPayment(false)} onDone={handleDone} />;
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
          <Button onClick={() => setShowPayment(true)}>Confirmar</Button>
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
