import { useQuery } from '@tanstack/react-query';
import { operationsApi } from '@klara/api-client';
import type { ProductionItem } from '@klara/api-client';
import { Card, StatusBadge, formatRelative } from '@klara/ui';
import { useConfigStore } from '../../stores/config.store';
import { queryKeys } from '../../lib/queryKeys';

interface BarcodeResultProps {
  item: ProductionItem;
}

export function BarcodeResult({ item }: BarcodeResultProps) {
  const stages = useConfigStore(s => s.getStages());
  const stage = stages.find(s => s.stageId === item.stageId);

  const { data: history } = useQuery({
    queryKey: queryKeys.production.history(item.itemId),
    queryFn: () => operationsApi.getHistory(item.itemId),
  });

  return (
    <div className="flex flex-col gap-4">
      <Card padding className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <p className="text-heading text-slate-950">{item.itemName}</p>
          {stage && <StatusBadge status="process" label={stage.name} />}
        </div>
        <p className="text-body text-slate-500">
          {item.orderNumber} · {item.customerName}
        </p>
      </Card>

      <Card padding>
        <h3 className="text-subhead text-slate-950 mb-2">Historial</h3>
        <div className="flex flex-col gap-2">
          {history?.length ? (
            history.map((h, i) => (
              <div key={i} className="flex justify-between text-body">
                <span className="text-slate-700">{h.stageName}</span>
                <span className="text-caption text-slate-400">{formatRelative(h.enteredAt)}</span>
              </div>
            ))
          ) : (
            <p className="text-caption text-slate-400">Sin historial disponible</p>
          )}
        </div>
      </Card>
    </div>
  );
}
