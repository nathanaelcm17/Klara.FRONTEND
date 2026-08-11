import { Button, Modal, formatDOP, klaraToast } from '@klara/ui';
import { usePosStore } from '../../stores/pos.store';
import { useOrder } from './useOrder';
import { handleFormMutationError } from '../../lib/formError';

interface ConfirmOrderModalProps {
  open: boolean;
  onClose: () => void;
}

export function ConfirmOrderModal({ open, onClose }: ConfirmOrderModalProps) {
  const customer = usePosStore(s => s.selectedCustomer);
  const orderLines = usePosStore(s => s.orderLines);
  const priority = usePosStore(s => s.priority);
  const promisedAt = usePosStore(s => s.promisedAt);
  const orderExtensions = usePosStore(s => s.orderExtensions);
  const getTotal = usePosStore(s => s.getTotal);
  const { createAndConfirm } = useOrder();

  function handleConfirm() {
    if (!customer || orderLines.length === 0) return;

    createAndConfirm.mutate(
      {
        customerId: customer.customerId,
        priority,
        promisedAt: promisedAt ? promisedAt.toISOString() : null,
        lines: orderLines.map(line => ({
          itemId: line.itemId,
          quantity: line.quantity,
          extensions: line.extensions,
        })),
        extensions: orderExtensions,
      },
      {
        onSuccess: () => {
          klaraToast.success('Orden confirmada');
          onClose();
        },
        onError: (err: Error) => {
          handleFormMutationError(err);
        },
      }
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
