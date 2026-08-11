import { Card } from '@klara/ui';
import { useConfigStore } from '../stores/config.store';

export function DashboardPage() {
  const tenantName = useConfigStore(s => s.config?.tenant.name);

  return (
    <div className="p-6">
      <h1 className="text-heading text-slate-950 mb-1">Panel de administración</h1>
      <p className="text-body text-slate-500 mb-6">{tenantName ?? 'Klara'}</p>

      <Card>
        <p className="text-body text-slate-500">
          Usa el menú lateral para gestionar inventario, compras y facturación.
        </p>
      </Card>
    </div>
  );
}
