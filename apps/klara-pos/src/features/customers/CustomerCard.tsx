import { Avatar, Card, formatPhone } from '@klara/ui';
import { X } from 'lucide-react';
import { usePosStore } from '../../stores/pos.store';
import { useConfigStore } from '../../stores/config.store';

export function CustomerCard() {
  const customer = usePosStore(s => s.selectedCustomer);
  const setCustomer = usePosStore(s => s.setCustomer);
  const customerLabel = useConfigStore(s => s.getLabel('customerLabel'));

  if (!customer) return null;

  return (
    <Card className="flex items-center justify-between" padding>
      <div className="flex items-center gap-3">
        <Avatar name={customer.fullName} />
        <div>
          <p className="text-body font-semibold text-slate-950">{customer.fullName}</p>
          <p className="text-caption text-slate-500">{formatPhone(customer.phone)}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-caption text-slate-400">{customerLabel || 'Cliente'}</span>
        <button
          onClick={() => setCustomer(null)}
          className="p-1 rounded-btn text-slate-400 hover:text-slate-700 hover:bg-surface transition-colors"
        >
          <X size={16} />
        </button>
      </div>
    </Card>
  );
}
