import type { ProductionItem, TenantConfig } from '@klara/api-client';
import { ProductionItemCard } from './ProductionItemCard';

type Stage = TenantConfig['stages'][number];

interface StageColumnProps {
  stage: Stage;
  items: ProductionItem[];
  onSelectItem: (item: ProductionItem) => void;
}

export function StageColumn({ stage, items, onSelectItem }: StageColumnProps) {
  return (
    <div className="flex flex-col gap-2 w-72 flex-shrink-0 h-full">
      <div className="flex items-center gap-2 px-1">
        <span>{stage.icon}</span>
        <h3 className="text-subhead text-slate-950">{stage.name}</h3>
        <span className="text-caption text-slate-400">({items.length})</span>
      </div>
      <div className="flex flex-col gap-2 overflow-y-auto flex-1 pb-4">
        {items.length === 0 ? (
          <p className="text-caption text-slate-400 text-center py-6">Sin ítems</p>
        ) : (
          items.map(item => <ProductionItemCard key={item.itemId} item={item} onClick={onSelectItem} />)
        )}
      </div>
    </div>
  );
}
