import { useState } from 'react';
import { Button, Modal, Select, Textarea, klaraToast } from '@klara/ui';
import type { ProductionItem } from '@klara/api-client';
import { useConfigStore } from '../../stores/config.store';
import { useProductionActions } from './useProduction';

interface AdvanceStageModalProps {
  item: ProductionItem | null;
  branchId: string;
  onClose: () => void;
}

export function AdvanceStageModal({ item, branchId, onClose }: AdvanceStageModalProps) {
  const stages = useConfigStore(s => s.getStages());
  const { advanceStage } = useProductionActions(branchId);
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
        onError: (err: Error) => klaraToast.error(err.message),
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
      </div>
    </Modal>
  );
}
