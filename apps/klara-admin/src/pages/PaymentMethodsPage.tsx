import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Modal, StatusBadge, Table, klaraToast, type TableColumn } from '@klara/ui';
import { Plus } from 'lucide-react';
import type { PaymentMethodConfig } from '@klara/api-client';
import { useCreatePaymentMethod, usePaymentMethods, useUpdatePaymentMethod } from '../features/billing/usePaymentMethods';
import { handleFormMutationError } from '../lib/formError';

const schema = z.object({
  code: z.string().min(1, 'Requerido').max(30),
  name: z.string().min(1, 'Requerido').max(100),
  requiresReference: z.boolean().default(false),
});

type FormValues = z.infer<typeof schema>;

export function PaymentMethodsPage() {
  const { data: methods, isLoading, isError, refetch } = usePaymentMethods();
  const createMethod = useCreatePaymentMethod();
  const updateMethod = useUpdatePaymentMethod();

  const [editing, setEditing] = useState<PaymentMethodConfig | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema) });

  function openCreate() {
    setEditing(null);
    reset({ code: '', name: '', requiresReference: false });
    setModalOpen(true);
  }

  function openEdit(method: PaymentMethodConfig) {
    setEditing(method);
    reset({ code: method.code, name: method.name, requiresReference: method.requiresReference });
    setModalOpen(true);
  }

  function onSubmit(values: FormValues) {
    if (editing) {
      updateMethod.mutate(
        { id: editing.paymentMethodId, dto: { ...values, isActive: true } },
        {
          onSuccess: () => {
            klaraToast.success('Método de pago actualizado');
            setModalOpen(false);
          },
          onError: err => handleFormMutationError<FormValues>(err, setError),
        }
      );
    } else {
      createMethod.mutate(values, {
        onSuccess: () => {
          klaraToast.success('Método de pago creado');
          setModalOpen(false);
        },
        onError: err => handleFormMutationError<FormValues>(err, setError),
      });
    }
  }

  const columns: TableColumn<PaymentMethodConfig>[] = [
    { key: 'name', header: 'Nombre', render: m => <span className="font-semibold">{m.name}</span> },
    { key: 'code', header: 'Código', render: m => m.code },
    { key: 'reference', header: '', render: m => (m.requiresReference ? <StatusBadge status="process" label="Requiere referencia" /> : null) },
  ];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-heading text-slate-950">Métodos de pago</h1>
          <p className="text-body text-slate-500">Formas de pago disponibles al cobrar.</p>
        </div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>
          Nuevo método
        </Button>
      </div>

      <Table
        columns={columns}
        rows={methods ?? []}
        rowKey={m => m.paymentMethodId}
        loading={isLoading}
        errorMessage={isError ? 'No se pudieron cargar los métodos de pago.' : undefined}
        onRetry={isError ? () => refetch() : undefined}
        emptyMessage="No hay métodos de pago configurados"
        onRowClick={openEdit}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar método de pago' : 'Nuevo método de pago'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button loading={createMethod.isPending || updateMethod.isPending} onClick={handleSubmit(onSubmit)}>
              Guardar
            </Button>
          </>
        }
      >
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
          <Input label="Nombre" placeholder="Efectivo" error={errors.name?.message} {...register('name')} />
          <Input label="Código" placeholder="cash" error={errors.code?.message} {...register('code')} />
          <label className="flex items-center gap-2 text-body text-slate-700">
            <input type="checkbox" {...register('requiresReference')} />
            Requiere número de referencia
          </label>
        </form>
      </Modal>
    </div>
  );
}
