import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Modal, StatusBadge, Table, klaraToast, type TableColumn } from '@klara/ui';
import { Plus } from 'lucide-react';
import type { Tax } from '@klara/api-client';
import { useCreateTax, useTaxes, useUpdateTax } from '../features/billing/useTaxes';
import { handleFormMutationError } from '../lib/formError';

const schema = z.object({
  name: z.string().min(1, 'Requerido').max(100),
  ratePercent: z.coerce.number().min(0).max(100),
  isDefault: z.boolean().default(false),
  isExempt: z.boolean().default(false),
});

type FormValues = z.infer<typeof schema>;

export function TaxesPage() {
  const { data: taxes, isLoading, isError, refetch } = useTaxes();
  const createTax = useCreateTax();
  const updateTax = useUpdateTax();

  const [editing, setEditing] = useState<Tax | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema) });

  function openCreate() {
    setEditing(null);
    reset({ name: '', ratePercent: 18, isDefault: false, isExempt: false });
    setModalOpen(true);
  }

  function openEdit(tax: Tax) {
    setEditing(tax);
    reset({ name: tax.name, ratePercent: tax.rate * 100, isDefault: tax.isDefault, isExempt: tax.isExempt });
    setModalOpen(true);
  }

  function onSubmit(values: FormValues) {
    const rate = values.ratePercent / 100;
    if (editing) {
      updateTax.mutate(
        { id: editing.taxId, dto: { name: values.name, rate, isDefault: values.isDefault, isExempt: values.isExempt, isActive: true } },
        {
          onSuccess: () => {
            klaraToast.success('Impuesto actualizado');
            setModalOpen(false);
          },
          onError: err => handleFormMutationError<FormValues>(err, setError),
        }
      );
    } else {
      createTax.mutate(
        { name: values.name, rate, isDefault: values.isDefault, isExempt: values.isExempt },
        {
          onSuccess: () => {
            klaraToast.success('Impuesto creado');
            setModalOpen(false);
          },
          onError: err => handleFormMutationError<FormValues>(err, setError),
        }
      );
    }
  }

  const columns: TableColumn<Tax>[] = [
    { key: 'name', header: 'Nombre', render: t => <span className="font-semibold">{t.name}</span> },
    { key: 'rate', header: 'Tasa', render: t => `${(t.rate * 100).toFixed(2)}%`, align: 'right' },
    { key: 'exempt', header: '', render: t => (t.isExempt ? <StatusBadge status="neutral" label="Exento" /> : null) },
    { key: 'default', header: '', render: t => (t.isDefault ? <StatusBadge status="success" label="Por defecto" /> : null) },
  ];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-heading text-slate-950">Impuestos</h1>
          <p className="text-body text-slate-500">Tasas de impuesto disponibles para las líneas de factura.</p>
        </div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>
          Nuevo impuesto
        </Button>
      </div>

      <Table
        columns={columns}
        rows={taxes ?? []}
        rowKey={t => t.taxId}
        loading={isLoading}
        errorMessage={isError ? 'No se pudieron cargar los impuestos.' : undefined}
        onRetry={isError ? () => refetch() : undefined}
        emptyMessage="No hay impuestos configurados"
        onRowClick={openEdit}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar impuesto' : 'Nuevo impuesto'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button loading={createTax.isPending || updateTax.isPending} onClick={handleSubmit(onSubmit)}>
              Guardar
            </Button>
          </>
        }
      >
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
          <Input label="Nombre" placeholder="ITBIS" error={errors.name?.message} {...register('name')} />
          <Input label="Tasa (%)" type="number" step="0.01" error={errors.ratePercent?.message} {...register('ratePercent')} />
          <label className="flex items-center gap-2 text-body text-slate-700">
            <input type="checkbox" {...register('isExempt')} />
            Exento (tasa 0)
          </label>
          <label className="flex items-center gap-2 text-body text-slate-700">
            <input type="checkbox" {...register('isDefault')} />
            Usar por defecto en nuevas líneas
          </label>
        </form>
      </Modal>
    </div>
  );
}
