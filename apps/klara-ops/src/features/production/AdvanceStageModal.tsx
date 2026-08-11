import { useState } from 'react';
import { Button, Modal, Select, Textarea, klaraToast } from '@klara/ui';
import type { ProductionItem } from '@klara/api-client';
import { useConfigStore } from '../../stores/config.store';
import { useProductionActions, useProductionHistory } from './useProduction';
import { handleFormMutationError } from '../../lib/formError';

interface AdvanceStageModalProps {
  item: ProductionItem | null;
  branchId: string;
  onClose: () => void;
}

export function AdvanceStageModal({ item, branchId, onClose }: AdvanceStageModalProps) {
  const stages = useConfigStore(s => s.getStages());
  const { advanceStage } = useProductionActions(branchId);
  const { data: history, isLoading: historyLoading } = useProductionHistory(item?.itemId ?? null);
  const [toStageId, setToStageId] = useState('');
  const [notes, setNotes] = useState('');

  if (!item) return null;

  const nextStages = stages.filter(s => s.stageId !== item.stageId);

  function handleAdvance() {
    if (!toStageId || !item) return;
    advanceStage.mutate(
      { itemId: item.itemId, dto: { toStageId, notes } },
      {
        onSuccess: () => {
          klaraToast.success('Etapa actualizada');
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
      title={`Avanzar: ${item.itemName}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button loading={advanceStage.isPending} disabled={!toStageId} onClick={handleAdvance}>
            Confirmar
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Select
          label="Nueva etapa"
          value={toStageId}
          onChange={e => setToStageId(e.target.value)}
          options={nextStages.map(s => ({ value: s.stageId, label: s.name }))}
        />
        <Textarea label="Notas (opcional)" value={notes} onChange={e => setNotes(e.target.value)} />
        {advanceStage.isPending && <p className="text-caption text-slate-500">Guardando transición...</p>}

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
      </div>
    </Modal>
  );
}
