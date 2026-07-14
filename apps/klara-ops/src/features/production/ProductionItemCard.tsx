import { Card, StatusBadge, getSlaStatus } from '@klara/ui';
import type { ProductionItem } from '@klara/api-client';

interface ProductionItemCardProps {
  item: ProductionItem;
  onClick: (item: ProductionItem) => void;
}

const SLA_TO_STATUS = { red: 'danger', amber: 'warning', green: 'success' } as const;

export function ProductionItemCard({ item, onClick }: ProductionItemCardProps) {
  const sla = item.promisedAt ? getSlaStatus(item.promisedAt) : null;

  return (
    <button onClick={() => onClick(item)} className="text-left w-full">
      <Card padding className="flex flex-col gap-1.5 hover:shadow-modal transition-shadow">
        <div className="flex items-center justify-between">
          <p className="text-body font-semibold text-slate-950">{item.itemName}</p>
          {item.priority !== 'normal' && (
            <StatusBadge status="warning" label={item.priority === 'express' ? 'Express' : 'Mismo día'} />
          )}
        </div>
        <p className="text-caption text-slate-500">
          {item.orderNumber} · {item.customerName}
        </p>
        {sla && <StatusBadge status={SLA_TO_STATUS[sla.color]} label={sla.label} />}
      </Card>
    </button>
  );
}
