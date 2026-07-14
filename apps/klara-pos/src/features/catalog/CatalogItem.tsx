import { Card, IconBox, formatDOP } from '@klara/ui';
import { Shirt } from 'lucide-react';
import type { CatalogItem } from '@klara/api-client';

interface CatalogItemCardProps {
  item: CatalogItem;
  onAdd: (item: CatalogItem) => void;
}

export function CatalogItemCard({ item, onAdd }: CatalogItemCardProps) {
  return (
    <button onClick={() => onAdd(item)} className="text-left">
      <Card className="flex flex-col gap-2 hover:shadow-modal transition-shadow" padding>
        <IconBox icon={item.icon ?? <Shirt size={18} />} />
        <div>
          <p className="text-body font-semibold text-slate-950">{item.name}</p>
          {item.description && <p className="text-caption text-slate-500">{item.description}</p>}
        </div>
        <p className="text-subhead text-primary">{formatDOP(item.price)}</p>
      </Card>
    </button>
  );
}
