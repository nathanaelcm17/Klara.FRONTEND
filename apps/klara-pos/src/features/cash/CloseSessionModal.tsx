import { useState } from 'react';
import { Button, Modal, Input, Textarea, klaraToast, formatDOP } from '@klara/ui';
import { useCashSession } from './useCashSession';
import { handleFormMutationError } from '../../lib/formError';

const DENOMINATIONS = [2000, 1000, 500, 200, 100, 50, 25];

interface CloseSessionModalProps {
  open: boolean;
  onClose: () => void;
  terminalId: string;
  sessionId: string;
}

export function CloseSessionModal({ open, onClose, terminalId, sessionId }: CloseSessionModalProps) {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState('');
  const { close } = useCashSession(terminalId);

  const total = DENOMINATIONS.reduce((sum, d) => sum + d * (counts[d] ?? 0), 0);

  function handleClose() {
    close.mutate(
      { sessionId, dto: { denominations: counts, notes } },
      {
        onSuccess: () => {
          klaraToast.success('Caja cerrada');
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
      title="Cierre de caja (arqueo)"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button loading={close.isPending} onClick={handleClose}>
            Cerrar caja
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
        <p className="text-heading text-slate-950 mt-2">Total contado: {formatDOP(total)}</p>
        <Textarea label="Notas (opcional)" value={notes} onChange={e => setNotes(e.target.value)} />
      </div>
    </Modal>
  );
}
