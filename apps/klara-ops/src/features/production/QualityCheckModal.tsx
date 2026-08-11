import { useState } from 'react';
import { Button, Modal, Textarea, klaraToast } from '@klara/ui';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { ProductionItem } from '@klara/api-client';
import { useProductionActions, useProductionHistory } from './useProduction';
import { handleFormMutationError } from '../../lib/formError';

interface QualityCheckModalProps {
  item: ProductionItem | null;
  branchId: string;
  onClose: () => void;
}

export function QualityCheckModal({ item, branchId, onClose }: QualityCheckModalProps) {
  const { qualityCheck } = useProductionActions(branchId);
  const { data: history, isLoading: historyLoading } = useProductionHistory(item?.itemId ?? null);
  const [notes, setNotes] = useState('');

  if (!item) return null;

  function handleDecision(approved: boolean) {
    if (!item) return;
    if (!approved && notes.trim().length < 3) {
      klaraToast.error('Indica una razón de rechazo');
      return;
    }

    qualityCheck.mutate(
      { itemId: item.itemId, dto: { approved, notes } },
      {
        onSuccess: () => {
          klaraToast.success(approved ? 'Aprobado' : 'Rechazado');
          onClose();
        },
        onError: err => handleFormMutationError(err),
      }
    );
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={`Control de calidad: ${item.itemName}`}
      footer={
        <>
          <Button variant="danger" icon={<XCircle size={16} />} loading={qualityCheck.isPending} onClick={() => handleDecision(false)}>
            Rechazar
          </Button>
          <Button icon={<CheckCircle2 size={16} />} loading={qualityCheck.isPending} onClick={() => handleDecision(true)}>
            Aprobar
          </Button>
        </>
      }
    >
      <Textarea label="Notas" value={notes} onChange={e => setNotes(e.target.value)} />
      {qualityCheck.isPending && <p className="text-caption text-slate-500">Guardando control de calidad...</p>}
      <div className="rounded-btn border border-border p-3">
        <p className="text-label text-slate-700 mb-2">Historial reciente</p>
        {historyLoading ? (
          <p className="text-caption text-slate-500">Cargando historial...</p>
        ) : history?.length ? (
          <div className="flex flex-col gap-1">
            {history.slice(0, 3).map(entry => (
              <p key={`${entry.stageId}-${entry.enteredAt}`} className="text-caption text-slate-600">
                {entry.stageName} · {entry.userName}
              </p>
            ))}
          </div>
        ) : (
          <p className="text-caption text-slate-500">Sin historial para este ítem.</p>
        )}
      </div>
    </Modal>
  );
}
