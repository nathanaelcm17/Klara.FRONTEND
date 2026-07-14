import { useState } from 'react';
import type { ProductionItem } from '@klara/api-client';
import { useConfigStore } from '../../stores/config.store';
import { useAuthStore } from '../../stores/auth.store';
import { useProductionBoard } from './useProduction';
import { StageColumn } from './StageColumn';
import { AdvanceStageModal } from './AdvanceStageModal';
import { QualityCheckModal } from './QualityCheckModal';

// Columnas generadas desde useConfigStore().getStages()
// NO hardcodeadas — se adaptan al vertical configurado
export function KanbanBoard() {
  const stages = useConfigStore(s => s.getStages());
  const branchId = useAuthStore(s => s.user?.branchId) ?? '';
  const { data: board } = useProductionBoard(branchId);
  const [selectedItem, setSelectedItem] = useState<ProductionItem | null>(null);

  const stageById = new Map(stages.map(s => [s.stageId, s]));
  const currentStage = selectedItem ? stageById.get(selectedItem.stageId) : null;

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 h-full p-4">
      {stages.map(stage => (
        <StageColumn
          key={stage.stageId}
          stage={stage}
          items={board?.columns.find(c => c.stageId === stage.stageId)?.items ?? []}
          onSelectItem={setSelectedItem}
        />
      ))}

      {selectedItem && currentStage?.requiresQualityCheck ? (
        <QualityCheckModal item={selectedItem} branchId={branchId} onClose={() => setSelectedItem(null)} />
      ) : (
        <AdvanceStageModal item={selectedItem} branchId={branchId} onClose={() => setSelectedItem(null)} />
      )}
    </div>
  );
}
