import { cn } from '@klara/ui';
import type { OrderPriority } from '@klara/api-client';
import { usePosStore } from '../../stores/pos.store';

const OPTIONS: { value: OrderPriority; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'express', label: 'Express' },
  { value: 'same_day', label: 'Mismo día' },
];

export function PrioritySelector() {
  const priority = usePosStore(s => s.priority);
  const setPriority = usePosStore(s => s.setPriority);

  return (
    <div className="flex gap-2">
      {OPTIONS.map(opt => (
        <button
          key={opt.value}
          type="button"
          onClick={() => setPriority(opt.value)}
          className={cn(
            'flex-1 px-3 py-1.5 rounded-pill text-label border transition-colors',
            priority === opt.value
              ? 'bg-primary-bg border-primary-light text-primary-text font-semibold'
              : 'bg-white border-border text-slate-700 hover:border-border-strong'
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
