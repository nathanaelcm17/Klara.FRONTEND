import { useState } from 'react';
import { ChevronDown, ChevronUp, Minus, Plus, Trash2 } from 'lucide-react';
import { formatDOP, cn } from '@klara/ui';
import type { OrderLine } from '../../stores/pos.store';
import { usePosStore } from '../../stores/pos.store';

interface OrderLineItemProps {
  line: OrderLine;
}

export function OrderLineItem({ line }: OrderLineItemProps) {
  const [expanded, setExpanded] = useState(false);
  const removeLine = usePosStore(s => s.removeLine);
  const updateQuantity = usePosStore(s => s.updateQuantity);

  return (
    <div className="border border-border rounded-btn overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2">
        <button className="flex items-center gap-1.5 text-left flex-1" onClick={() => setExpanded(v => !v)}>
          {expanded ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
          <span className="text-body font-semibold text-slate-950">{line.itemName}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => updateQuantity(line.lineId, line.quantity - 1)}
            className="p-1 rounded-btn text-slate-500 hover:bg-surface"
          >
            <Minus size={14} />
          </button>
          <span className="text-body w-5 text-center">{line.quantity}</span>
          <button
            onClick={() => updateQuantity(line.lineId, line.quantity + 1)}
            className="p-1 rounded-btn text-slate-500 hover:bg-surface"
          >
            <Plus size={14} />
          </button>
          <span className="text-body font-semibold w-20 text-right">{formatDOP(line.unitPrice * line.quantity)}</span>
          <button
            onClick={() => removeLine(line.lineId)}
            className="p-1 rounded-btn text-slate-400 hover:text-danger-text hover:bg-danger-bg"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className={cn('px-3 pb-3 pt-1 border-t border-border bg-surface')}>
          <p className="text-caption text-slate-500">Sin campos adicionales configurados para este ítem.</p>
        </div>
      )}
    </div>
  );
}
