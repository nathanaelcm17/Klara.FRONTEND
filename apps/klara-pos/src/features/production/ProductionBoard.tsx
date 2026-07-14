import { useQuery } from '@tanstack/react-query';
import { operationsApi } from '@klara/api-client';
import { Card, StatusBadge, getSlaStatus } from '@klara/ui';
import { useConfigStore } from '../../stores/config.store';
import { useAuthStore } from '../../stores/auth.store';
import { queryKeys } from '../../lib/queryKeys';

// Vista de solo lectura del kanban de producción para el cajero.
// La app klara-ops tiene la versión interactiva (avanzar etapa, QC).
export function ProductionBoard() {
  const stages = useConfigStore(s => s.getStages());
  const branchId = useAuthStore(s => s.user?.branchId) ?? '';

  const { data: board } = useQuery({
    queryKey: queryKeys.production.board(branchId),
    queryFn: () => operationsApi.getBoard(branchId),
    refetchInterval: 30_000,
    enabled: !!branchId,
  });

  return (
    <div className="flex gap-4 overflow-x-auto h-full p-4">
      {stages.map(stage => {
        const items = board?.columns.find(c => c.stageId === stage.stageId)?.items ?? [];
        return (
          <div key={stage.stageId} className="flex flex-col gap-2 w-64 flex-shrink-0">
            <div className="flex items-center gap-2 px-1">
              <span>{stage.icon}</span>
              <h3 className="text-subhead text-slate-950">{stage.name}</h3>
              <span className="text-caption text-slate-400">({items.length})</span>
            </div>
            <div className="flex flex-col gap-2 overflow-y-auto">
              {items.map(item => {
                const sla = item.promisedAt ? getSlaStatus(item.promisedAt) : null;
                return (
                  <Card key={item.itemId} padding className="flex flex-col gap-1">
                    <p className="text-body font-semibold text-slate-950">{item.itemName}</p>
                    <p className="text-caption text-slate-500">{item.customerName}</p>
                    {sla && <StatusBadge status={sla.color === 'red' ? 'danger' : sla.color === 'amber' ? 'warning' : 'success'} label={sla.label} />}
                  </Card>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
