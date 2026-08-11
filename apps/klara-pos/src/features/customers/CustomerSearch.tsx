import { useState } from 'react';
import { Search, UserPlus } from 'lucide-react';
import { Input, Spinner } from '@klara/ui';
import { customersApi } from '@klara/api-client';
import type { Customer, CustomerSearchResult } from '@klara/api-client';
import { usePosStore } from '../../stores/pos.store';
import { useCustomerSearch } from './useCustomerSearch';
import { NewCustomerModal } from './NewCustomerModal';

export function CustomerSearch() {
  const [query, setQuery] = useState('');
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [open, setOpen] = useState(false);
  const setCustomer = usePosStore(s => s.setCustomer);
  const { data: results, isFetching, isError, refetch } = useCustomerSearch(query);

  async function handleSelect(result: CustomerSearchResult) {
    const customer: Customer = await customersApi.getById(result.customerId);
    setCustomer(customer);
    setQuery('');
    setOpen(false);
  }

  return (
    <div className="relative">
      <div className="flex gap-2">
        <div className="flex-1">
          <Input
            id="customer-search-input"
            icon={<Search size={16} />}
            placeholder="Buscar cliente por nombre o teléfono..."
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            suffix={isFetching ? <Spinner size="sm" /> : undefined}
          />
        </div>
        <button
          onClick={() => setShowNewCustomer(true)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-btn border border-border text-primary text-sm font-semibold hover:bg-primary-bg transition-colors"
        >
          <UserPlus size={16} />
          Nuevo
        </button>
      </div>

      {open && query.trim().length >= 2 && (
        <div className="absolute z-10 mt-1 w-full bg-white border border-border rounded-card shadow-card max-h-64 overflow-y-auto">
          {isError ? (
            <div className="px-4 py-3">
              <p className="text-caption text-danger-text">No se pudo buscar clientes.</p>
              <button onClick={() => refetch()} className="mt-2 text-caption text-primary font-semibold hover:underline">
                Reintentar
              </button>
            </div>
          ) : results?.length ? (
            results.map(r => (
              <button
                key={r.customerId}
                onClick={() => handleSelect(r)}
                className="w-full text-left px-4 py-2.5 hover:bg-surface transition-colors"
              >
                <p className="text-body font-semibold text-slate-950">{r.fullName}</p>
                <p className="text-caption text-slate-500">{r.phone}</p>
              </button>
            ))
          ) : (
            <p className="px-4 py-3 text-caption text-slate-400">Sin resultados</p>
          )}
        </div>
      )}

      <NewCustomerModal
        open={showNewCustomer}
        onClose={() => setShowNewCustomer(false)}
        onCreated={customer => {
          setCustomer(customer);
          setShowNewCustomer(false);
        }}
      />
    </div>
  );
}
