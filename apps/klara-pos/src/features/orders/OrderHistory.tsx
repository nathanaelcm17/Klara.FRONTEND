import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ordersApi } from '@klara/api-client';
import { Input, Skeleton, StatusBadge, formatDOP, formatDate } from '@klara/ui';
import { Search } from 'lucide-react';
import { queryKeys } from '../../lib/queryKeys';

const STATUS_MAP: Record<string, 'success' | 'process' | 'warning' | 'danger' | 'neutral'> = {
  ready: 'success',
  in_production: 'process',
  draft: 'neutral',
  overdue: 'danger',
};

export function OrderHistory() {
  const [search, setSearch] = useState('');
  const { data: orders, isLoading } = useQuery({
    queryKey: queryKeys.orders.list({ search }),
    queryFn: () => ordersApi.list({ search }),
  });

  return (
    <div className="flex flex-col gap-4 p-6">
      <Input
        icon={<Search size={16} />}
        placeholder="Buscar por número de orden o cliente..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="max-w-sm"
      />

      <div className="border border-border rounded-card overflow-hidden bg-white">
        <table className="w-full text-body">
          <thead className="bg-surface text-label text-slate-500">
            <tr>
              <th className="text-left px-4 py-2.5">Orden</th>
              <th className="text-left px-4 py-2.5">Cliente</th>
              <th className="text-left px-4 py-2.5">Estado</th>
              <th className="text-left px-4 py-2.5">Fecha</th>
              <th className="text-right px-4 py-2.5">Total</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td className="px-4 py-3" colSpan={5}>
                    <Skeleton className="h-5" />
                  </td>
                </tr>
              ))
            ) : orders?.length ? (
              orders.map(order => (
                <tr key={order.orderId} className="border-t border-border hover:bg-surface">
                  <td className="px-4 py-2.5 font-semibold text-slate-950">{order.orderNumber}</td>
                  <td className="px-4 py-2.5">{order.customerName}</td>
                  <td className="px-4 py-2.5">
                    <StatusBadge status={STATUS_MAP[order.status] ?? 'neutral'} label={order.status} />
                  </td>
                  <td className="px-4 py-2.5 text-slate-500">{formatDate(order.createdAt)}</td>
                  <td className="px-4 py-2.5 text-right font-semibold">{formatDOP(order.total)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-4 py-6 text-center text-slate-400" colSpan={5}>
                  Sin órdenes registradas
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
