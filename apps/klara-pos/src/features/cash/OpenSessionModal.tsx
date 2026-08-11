import { useState } from 'react';
import { Button, Modal, Input, klaraToast, formatDOP } from '@klara/ui';
import { useCashSession } from './useCashSession';
import { handleFormMutationError } from '../../lib/formError';

const DENOMINATIONS = [2000, 1000, 500, 200, 100, 50, 25];

interface OpenSessionModalProps {
  open: boolean;
  onClose: () => void;
  terminalId: string;
}

export function OpenSessionModal({ open, onClose, terminalId }: OpenSessionModalProps) {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const { open: openSession } = useCashSession(terminalId);

  const total = DENOMINATIONS.reduce((sum, d) => sum + d * (counts[d] ?? 0), 0);

  function handleOpen() {
    openSession.mutate(
      { terminalId, openingAmount: total, denominations: counts },
      {
        onSuccess: () => {
          klaraToast.success('Caja abierta');
          onClose();
        },
        onError: err => handleFormMutationError(err),
      }
    );
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Apertura de caja"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button loading={openSession.isPending} onClick={handleOpen}>
            Abrir caja
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        {DENOMINATIONS.map(d => (
          <div key={d} className="flex items-center gap-3">
            <span className="text-body w-20">{formatDOP(d)}</span>
            <Input
              type="number"
              min={0}
              value={counts[d] ?? 0}
              onChange={e => setCounts(prev => ({ ...prev, [d]: Number(e.target.value) }))}
            />
          </div>
        ))}
        <p className="text-heading text-slate-950 mt-2">Total: {formatDOP(total)}</p>
      </div>
    </Modal>
  );
}
