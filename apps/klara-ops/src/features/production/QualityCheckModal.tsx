import { useState } from 'react';
import { Button, Modal, Textarea, klaraToast } from '@klara/ui';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { ProductionItem } from '@klara/api-client';
import { useProductionActions } from './useProduction';

interface QualityCheckModalProps {
  item: ProductionItem | null;
  branchId: string;
  onClose: () => void;
}

export function QualityCheckModal({ item, branchId, onClose }: QualityCheckModalProps) {
  const { qualityCheck } = useProductionActions(branchId);
  const [notes, setNotes] = useState('');

  if (!item) return null;

  function handleDecision(approved: boolean) {
    if (!item) return;
    qualityCheck.mutate(
      { itemId: item.itemId, dto: { approved, notes } },
      {
        onSuccess: () => {
          klaraToast.success(approved ? 'Aprobado' : 'Rechazado');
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
      <Textarea label="Notas (opcional)" value={notes} onChange={e => setNotes(e.target.value)} />
    </Modal>
  );
}
