import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Modal, Select, Table, klaraToast, formatDate, formatDOP, type TableColumn } from '@klara/ui';
import { Plus } from 'lucide-react';
import type { InventoryEntry } from '@klara/api-client';
import { useItems } from '../features/catalog/useItems';
import { useSuppliers } from '../features/inventory/useSuppliers';
import { useCreateEntry, useEntries } from '../features/inventory/useEntries';
import { handleFormMutationError } from '../lib/formError';

const schema = z.object({
  itemId: z.string().min(1, 'Selecciona un producto'),
  supplierId: z.string().optional(),
  quantity: z.coerce.number().positive('Debe ser mayor a cero'),
  unitCost: z.coerce.number().min(0, 'No puede ser negativo'),
  reference: z.string().optional(),
  lotNumber: z.string().optional(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function InventoryEntriesPage() {
  const { data: entries, isLoading, isError, refetch } = useEntries();
  const { data: items } = useItems();
  const { data: suppliers } = useSuppliers();
  const createEntry = useCreateEntry();

  const [modalOpen, setModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  function openCreate() {
    reset({ itemId: '', supplierId: '', quantity: 1, unitCost: 0, reference: '', lotNumber: '', notes: '' });
    setModalOpen(true);
  }

  function onSubmit(values: FormValues) {
    createEntry.mutate(
      {
        itemId: values.itemId,
        supplierId: values.supplierId || null,
        quantity: values.quantity,
        unitCost: values.unitCost,
        reference: values.reference || null,
        lotNumber: values.lotNumber || null,
        notes: values.notes || null,
      },
      {
        onSuccess: () => {
          klaraToast.success('Entrada registrada — stock y costo promedio actualizados');
          setModalOpen(false);
        },
        onError: err => handleFormMutationError<FormValues>(err, setError),
      }
    );
  }

  const columns: TableColumn<InventoryEntry>[] = [
    { key: 'date', header: 'Fecha', render: e => formatDate(e.entryDate) },
    { key: 'item', header: 'Producto', render: e => <span className="font-semibold">{e.itemName}</span> },
    { key: 'supplier', header: 'Proveedor', render: e => e.supplierName ?? '—' },
    { key: 'quantity', header: 'Cantidad', render: e => e.quantity, align: 'right' },
    { key: 'unitCost', header: 'Costo unitario', render: e => formatDOP(e.unitCost), align: 'right' },
    { key: 'total', header: 'Total', render: e => formatDOP(e.quantity * e.unitCost), align: 'right' },
  ];

  const itemOptions = (items ?? []).map(i => ({ value: i.itemId, label: i.name }));
  const supplierOptions = (suppliers ?? []).map(s => ({ value: s.supplierId, label: s.name }));

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-heading text-slate-950">Entradas de inventario</h1>
          <p className="text-body text-slate-500">
            Cada entrada suma al stock y recalcula el costo promedio ponderado del producto.
          </p>
        </div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>
          Nueva entrada
        </Button>
      </div>

      <Table
        columns={columns}
        rows={entries ?? []}
        rowKey={e => e.entryId}
        loading={isLoading}
        errorMessage={isError ? 'No se pudieron cargar las entradas de inventario.' : undefined}
        onRetry={isError ? () => refetch() : undefined}
        emptyMessage="Sin entradas registradas"
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nueva entrada de inventario"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button loading={createEntry.isPending} onClick={handleSubmit(onSubmit)}>
              Registrar entrada
            </Button>
          </>
        }
      >
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
          <Controller
            control={control}
            name="itemId"
            render={({ field }) => <Select label="Producto" options={itemOptions} error={errors.itemId?.message} {...field} />}
          />
          <Controller
            control={control}
            name="supplierId"
            render={({ field }) => <Select label="Proveedor" options={supplierOptions} {...field} />}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Cantidad" type="number" step="0.001" error={errors.quantity?.message} {...register('quantity')} />
            <Input label="Costo unitario" type="number" step="0.0001" error={errors.unitCost?.message} {...register('unitCost')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Referencia" placeholder="Factura #" {...register('reference')} />
            <Input label="Lote" {...register('lotNumber')} />
          </div>
          <Input label="Notas" {...register('notes')} />
        </form>
      </Modal>
    </div>
  );
}
