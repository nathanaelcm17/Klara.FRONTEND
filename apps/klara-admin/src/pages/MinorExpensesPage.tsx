import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Modal, Select, StatusBadge, Table, klaraToast, formatDOP, formatDate, type TableColumn } from '@klara/ui';
import { Plus } from 'lucide-react';
import type { MinorExpense, MinorExpenseStatus } from '@klara/api-client';
import {
  useCreateMinorExpense,
  useIssueMinorExpense,
  useMinorExpenseCategories,
  useMinorExpenses,
  useVoidMinorExpense,
} from '../features/purchasing/useMinorExpenses';
import { handleFormMutationError } from '../lib/formError';

const schema = z.object({
  categoryId: z.string().optional(),
  description: z.string().min(1, 'Requerido').max(300),
  amount: z.coerce.number().min(0, 'No puede ser negativo'),
  manualNcf: z.string().optional(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const STATUS_LABELS: Record<MinorExpenseStatus, string> = { draft: 'Borrador', issued: 'Emitido', voided: 'Anulado' };
const STATUS_TONES: Record<MinorExpenseStatus, 'neutral' | 'success' | 'danger'> = { draft: 'neutral', issued: 'success', voided: 'danger' };

export function MinorExpensesPage() {
  const { data: expenses, isLoading, isError, refetch } = useMinorExpenses();
  const { data: categories } = useMinorExpenseCategories();
  const createExpense = useCreateMinorExpense();
  const issueExpense = useIssueMinorExpense();
  const voidExpense = useVoidMinorExpense();

  const [modalOpen, setModalOpen] = useState(false);

  const { register, control, handleSubmit, reset, setError, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema) });

  function openCreate() {
    reset({ categoryId: '', description: '', amount: 0, manualNcf: '', notes: '' });
    setModalOpen(true);
  }

  function onSubmit(values: FormValues) {
    createExpense.mutate(
      { categoryId: values.categoryId || null, description: values.description, amount: values.amount, manualNcf: values.manualNcf || null, notes: values.notes || null },
      {
        onSuccess: () => {
          klaraToast.success('Gasto menor registrado');
          setModalOpen(false);
        },
        onError: err => handleFormMutationError<FormValues>(err, setError),
      }
    );
  }

  function onIssue(expense: MinorExpense) {
    issueExpense.mutate(expense.minorExpenseId, {
      onSuccess: () => klaraToast.success('Gasto emitido'),
      onError: err => handleFormMutationError(err),
    });
  }

  function onVoid(expense: MinorExpense) {
    voidExpense.mutate(expense.minorExpenseId, {
      onSuccess: () => klaraToast.success('Gasto anulado'),
      onError: err => handleFormMutationError(err),
    });
  }

  const columns: TableColumn<MinorExpense>[] = [
    { key: 'description', header: 'Descripción', render: e => <span className="font-semibold">{e.description}</span> },
    { key: 'category', header: 'Categoría', render: e => e.categoryName ?? '—' },
    { key: 'date', header: 'Fecha', render: e => formatDate(e.expenseDate) },
    { key: 'amount', header: 'Monto', render: e => formatDOP(e.amount), align: 'right' },
    { key: 'status', header: 'Estado', render: e => <StatusBadge status={STATUS_TONES[e.status]} label={STATUS_LABELS[e.status]} /> },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: e => (
        <div className="flex justify-end gap-2" onClick={ev => ev.stopPropagation()}>
          {e.status === 'draft' && (
            <Button size="sm" variant="secondary" onClick={() => onIssue(e)}>
              Emitir
            </Button>
          )}
          {e.status !== 'voided' && (
            <Button size="sm" variant="danger" onClick={() => onVoid(e)}>
              Anular
            </Button>
          )}
        </div>
      ),
    },
  ];

  const categoryOptions = (categories ?? []).map(c => ({ value: c.minorExpenseCategoryId, label: c.name }));

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-heading text-slate-950">Gastos menores</h1>
          <p className="text-body text-slate-500">Caja chica — gastos operativos sin proveedor formal.</p>
        </div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>
          Nuevo gasto
        </Button>
      </div>

      <Table
        columns={columns}
        rows={expenses ?? []}
        rowKey={e => e.minorExpenseId}
        loading={isLoading}
        errorMessage={isError ? 'No se pudieron cargar los gastos menores.' : undefined}
        onRetry={isError ? () => refetch() : undefined}
        emptyMessage="No hay gastos menores registrados"
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nuevo gasto menor"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button loading={createExpense.isPending} onClick={handleSubmit(onSubmit)}>
              Registrar
            </Button>
          </>
        }
      >
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
          <Input label="Descripción" placeholder="Transporte, viáticos..." error={errors.description?.message} {...register('description')} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Monto" type="number" step="0.01" error={errors.amount?.message} {...register('amount')} />
            <Controller control={control} name="categoryId" render={({ field }) => <Select label="Categoría" options={categoryOptions} {...field} />} />
          </div>
          <Input label="NCF manual (opcional)" {...register('manualNcf')} />
          <Input label="Notas" {...register('notes')} />
        </form>
      </Modal>
    </div>
  );
}
