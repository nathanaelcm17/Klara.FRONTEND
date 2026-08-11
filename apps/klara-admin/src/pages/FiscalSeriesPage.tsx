import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Modal, Select, StatusBadge, Table, klaraToast, formatDate, type TableColumn } from '@klara/ui';
import { Plus } from 'lucide-react';
import type { FiscalSeries } from '@klara/api-client';
import { useCreateFiscalSeries, useDocumentTypes, useFiscalSeries, useUpdateFiscalSeries } from '../features/billing/useFiscalSeries';
import { handleFormMutationError } from '../lib/formError';

const schema = z.object({
  fiscalDocumentTypeId: z.string().min(1, 'Selecciona un tipo'),
  prefix: z.string().min(1, 'Requerido').max(20),
  padding: z.coerce.number().int().min(1).max(20).default(8),
  sequenceFrom: z.coerce.number().int().positive(),
  sequenceTo: z.coerce.number().int().positive(),
  isDefault: z.boolean().default(false),
});

type FormValues = z.infer<typeof schema>;

export function FiscalSeriesPage() {
  const { data: series, isLoading, isError, refetch } = useFiscalSeries();
  const { data: documentTypes } = useDocumentTypes();
  const createSeries = useCreateFiscalSeries();
  const updateSeries = useUpdateFiscalSeries();

  const [modalOpen, setModalOpen] = useState(false);

  const { register, control, handleSubmit, reset, setError, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { padding: 8, sequenceFrom: 1, sequenceTo: 5000, isDefault: false },
  });

  function openCreate() {
    reset({ fiscalDocumentTypeId: '', prefix: '', padding: 8, sequenceFrom: 1, sequenceTo: 5000, isDefault: false });
    setModalOpen(true);
  }

  function onSubmit(values: FormValues) {
    createSeries.mutate(values, {
      onSuccess: () => {
        klaraToast.success('Serie fiscal creada');
        setModalOpen(false);
      },
      onError: err => handleFormMutationError<FormValues>(err, setError),
    });
  }

  function toggleActive(s: FiscalSeries) {
    updateSeries.mutate(
      { id: s.fiscalSeriesId, dto: { expiresAt: s.expiresAt, isActive: !s.isActive, isDefault: s.isDefault } },
      {
        onSuccess: () => klaraToast.success(s.isActive ? 'Serie desactivada' : 'Serie activada'),
        onError: err => handleFormMutationError(err),
      }
    );
  }

  const columns: TableColumn<FiscalSeries>[] = [
    { key: 'type', header: 'Tipo', render: s => <span className="font-semibold">{s.documentTypeCode} — {s.documentTypeLabel}</span> },
    { key: 'prefix', header: 'Prefijo', render: s => s.prefix },
    { key: 'range', header: 'Rango', render: s => `${s.sequenceFrom} – ${s.sequenceTo}` },
    { key: 'remaining', header: 'Disponibles', render: s => s.remaining, align: 'right' },
    { key: 'expires', header: 'Vence', render: s => (s.expiresAt ? formatDate(s.expiresAt) : '—') },
    {
      key: 'status',
      header: 'Estado',
      render: s => (
        <div className="flex items-center gap-2">
          <StatusBadge status={s.isActive ? 'success' : 'neutral'} label={s.isActive ? 'Activa' : 'Inactiva'} />
          {s.isDefault && <StatusBadge status="process" label="Por defecto" />}
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: s => (
        <Button size="sm" variant="secondary" onClick={() => toggleActive(s)}>
          {s.isActive ? 'Desactivar' : 'Activar'}
        </Button>
      ),
    },
  ];

  const typeOptions = (documentTypes ?? []).map(t => ({ value: t.fiscalDocumentTypeId, label: `${t.code} — ${t.label}` }));

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-heading text-slate-950">Series fiscales</h1>
          <p className="text-body text-slate-500">Rangos de NCF/e-CF disponibles para emitir comprobantes.</p>
        </div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>
          Nueva serie
        </Button>
      </div>

      <Table
        columns={columns}
        rows={series ?? []}
        rowKey={s => s.fiscalSeriesId}
        loading={isLoading}
        errorMessage={isError ? 'No se pudieron cargar las series fiscales.' : undefined}
        onRetry={isError ? () => refetch() : undefined}
        emptyMessage="No hay series fiscales registradas"
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nueva serie fiscal"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button loading={createSeries.isPending} onClick={handleSubmit(onSubmit)}>
              Crear serie
            </Button>
          </>
        }
      >
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
          <Controller
            control={control}
            name="fiscalDocumentTypeId"
            render={({ field }) => <Select label="Tipo de comprobante" options={typeOptions} error={errors.fiscalDocumentTypeId?.message} {...field} />}
          />
          <Input label="Prefijo" placeholder="B0200000000" error={errors.prefix?.message} {...register('prefix')} />
          <div className="grid grid-cols-3 gap-4">
            <Input label="Relleno (dígitos)" type="number" {...register('padding')} />
            <Input label="Desde" type="number" {...register('sequenceFrom')} />
            <Input label="Hasta" type="number" {...register('sequenceTo')} />
          </div>
          <label className="flex items-center gap-2 text-body text-slate-700">
            <input type="checkbox" {...register('isDefault')} />
            Usar como serie por defecto para este tipo
          </label>
        </form>
      </Modal>
    </div>
  );
}
