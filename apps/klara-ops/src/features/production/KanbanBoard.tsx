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
  const { data: board, isLoading, isError, refetch } = useProductionBoard(branchId);
  const [selectedItem, setSelectedItem] = useState<ProductionItem | null>(null);

  const stageById = new Map(stages.map(s => [s.stageId, s]));
  const currentStage = selectedItem ? stageById.get(selectedItem.stageId) : null;

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center p-4">
        <p className="text-body text-slate-500">Cargando tablero...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="h-full flex items-center justify-center p-4">
        <div className="rounded-card border border-danger-border bg-danger-bg p-4 text-center">
          <p className="text-body text-danger-text">No se pudo cargar el tablero.</p>
          <button onClick={() => refetch()} className="mt-2 text-caption text-primary font-semibold hover:underline">
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  const totalItems = board?.columns.reduce((sum, column) => sum + column.items.length, 0) ?? 0;

  if (totalItems === 0) {
    return (
      <div className="h-full flex items-center justify-center p-4">
        <div className="rounded-card border border-dashed border-border bg-white px-6 py-8 text-center">
          <p className="text-body text-slate-500">No hay ítems en producción por ahora.</p>
        </div>
      </div>
    );
  }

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
