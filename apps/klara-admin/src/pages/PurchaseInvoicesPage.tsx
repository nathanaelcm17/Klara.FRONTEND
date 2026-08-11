import { useState } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Modal, Select, StatusBadge, Table, klaraToast, formatDOP, formatDate, type TableColumn } from '@klara/ui';
import { Plus, Trash2 } from 'lucide-react';
import type { PurchaseInvoice, PurchaseInvoiceStatus } from '@klara/api-client';
import { useItems } from '../features/catalog/useItems';
import { useSuppliers } from '../features/inventory/useSuppliers';
import {
  useAddPurchaseInvoicePayment,
  useCreatePurchaseInvoice,
  usePurchaseInvoices,
  useReceivePurchaseInvoice,
  useVoidPurchaseInvoice,
} from '../features/purchasing/usePurchaseInvoices';
import { handleFormMutationError } from '../lib/formError';

const schema = z.object({
  supplierId: z.string().min(1, 'Selecciona un proveedor'),
  supplierNcf: z.string().optional(),
  isrRetention: z.coerce.number().min(0).default(0),
  itbisRetention: z.coerce.number().min(0).default(0),
  notes: z.string().optional(),
  items: z
    .array(
      z.object({
        itemId: z.string().min(1, 'Selecciona un producto'),
        quantity: z.coerce.number().positive('Debe ser mayor a cero'),
        unitCost: z.coerce.number().min(0, 'No puede ser negativo'),
      })
    )
    .min(1, 'Agrega al menos un producto'),
});

type FormValues = z.infer<typeof schema>;

const paymentSchema = z.object({
  amount: z.coerce.number().positive('Debe ser mayor a cero'),
  method: z.string().min(1, 'Requerido'),
  reference: z.string().optional(),
});

type PaymentFormValues = z.infer<typeof paymentSchema>;

const STATUS_LABELS: Record<PurchaseInvoiceStatus, string> = {
  draft: 'Borrador',
  received: 'Recibida',
  paid: 'Pagada',
  voided: 'Anulada',
};

const STATUS_TONES: Record<PurchaseInvoiceStatus, 'neutral' | 'process' | 'success' | 'danger'> = {
  draft: 'neutral',
  received: 'process',
  paid: 'success',
  voided: 'danger',
};

export function PurchaseInvoicesPage() {
  const { data: invoices, isLoading, isError, refetch } = usePurchaseInvoices();
  const { data: suppliers } = useSuppliers();
  const { data: items } = useItems();
  const createInvoice = useCreatePurchaseInvoice();
  const receiveInvoice = useReceivePurchaseInvoice();
  const addPayment = useAddPurchaseInvoicePayment();
  const voidInvoice = useVoidPurchaseInvoice();

  const [modalOpen, setModalOpen] = useState(false);
  const [payTarget, setPayTarget] = useState<PurchaseInvoice | null>(null);
  const [detail, setDetail] = useState<PurchaseInvoice | null>(null);

  const { register, control, handleSubmit, reset, setError, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { isrRetention: 0, itbisRetention: 0, items: [{ itemId: '', quantity: 1, unitCost: 0 }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  const payForm = useForm<PaymentFormValues>({ resolver: zodResolver(paymentSchema), defaultValues: { method: 'transfer' } });

  function openCreate() {
    reset({ supplierId: '', supplierNcf: '', isrRetention: 0, itbisRetention: 0, notes: '', items: [{ itemId: '', quantity: 1, unitCost: 0 }] });
    setModalOpen(true);
  }

  function onSubmit(values: FormValues) {
    createInvoice.mutate(
      {
        supplierId: values.supplierId,
        supplierNcf: values.supplierNcf || null,
        isrRetention: values.isrRetention,
        itbisRetention: values.itbisRetention,
        notes: values.notes || null,
        items: values.items.map(i => ({ ...i, taxAmount: 0 })),
      },
      {
        onSuccess: () => {
          klaraToast.success('Factura de compra creada');
          setModalOpen(false);
        },
        onError: err => handleFormMutationError<FormValues>(err, setError),
      }
    );
  }

  function onReceive(invoice: PurchaseInvoice) {
    receiveInvoice.mutate(invoice.purchaseInvoiceId, {
      onSuccess: () => klaraToast.success('Factura recibida — stock y costo promedio actualizados'),
      onError: err => handleFormMutationError(err),
    });
  }

  function onVoid(invoice: PurchaseInvoice) {
    voidInvoice.mutate(invoice.purchaseInvoiceId, {
      onSuccess: () => klaraToast.success('Factura anulada'),
      onError: err => handleFormMutationError(err),
    });
  }

  function openPay(invoice: PurchaseInvoice) {
    payForm.reset({ amount: invoice.balance, method: 'transfer', reference: '' });
    setPayTarget(invoice);
  }

  function onPay(values: PaymentFormValues) {
    if (!payTarget) return;
    addPayment.mutate(
      { id: payTarget.purchaseInvoiceId, dto: { amount: values.amount, method: values.method, reference: values.reference || null } },
      {
        onSuccess: () => {
          klaraToast.success('Pago registrado');
          setPayTarget(null);
        },
        onError: err => handleFormMutationError<PaymentFormValues>(err, payForm.setError),
      }
    );
  }

  const columns: TableColumn<PurchaseInvoice>[] = [
    { key: 'supplier', header: 'Proveedor', render: i => <span className="font-semibold">{i.supplierName}</span> },
    { key: 'date', header: 'Fecha', render: i => formatDate(i.invoiceDate) },
    { key: 'ncf', header: 'NCF proveedor', render: i => i.supplierNcf ?? '—' },
    { key: 'total', header: 'Total', render: i => formatDOP(i.total), align: 'right' },
    { key: 'balance', header: 'Saldo', render: i => formatDOP(i.balance), align: 'right' },
    { key: 'status', header: 'Estado', render: i => <StatusBadge status={STATUS_TONES[i.status]} label={STATUS_LABELS[i.status]} /> },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: i => (
        <div className="flex justify-end gap-2" onClick={e => e.stopPropagation()}>
          {i.status === 'draft' && (
            <Button size="sm" variant="secondary" onClick={() => onReceive(i)}>
              Recibir
            </Button>
          )}
          {(i.status === 'received' || i.status === 'paid') && i.balance > 0 && (
            <Button size="sm" variant="secondary" onClick={() => openPay(i)}>
              Registrar pago
            </Button>
          )}
          {i.status !== 'voided' && (
            <Button size="sm" variant="danger" onClick={() => onVoid(i)}>
              Anular
            </Button>
          )}
        </div>
      ),
    },
  ];

  const supplierOptions = (suppliers ?? []).map(s => ({ value: s.supplierId, label: s.name }));
  const itemOptions = (items ?? []).map(i => ({ value: i.itemId, label: i.name }));

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-heading text-slate-950">Facturas de compra</h1>
          <p className="text-body text-slate-500">Cuentas por pagar a proveedores. Recibir suma stock automáticamente.</p>
        </div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>
          Nueva factura
        </Button>
      </div>

      <Table
        columns={columns}
        rows={invoices ?? []}
        rowKey={i => i.purchaseInvoiceId}
        loading={isLoading}
        errorMessage={isError ? 'No se pudieron cargar las facturas de compra.' : undefined}
        onRetry={isError ? () => refetch() : undefined}
        emptyMessage="No hay facturas de compra registradas"
        onRowClick={setDetail}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nueva factura de compra"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button loading={createInvoice.isPending} onClick={handleSubmit(onSubmit)}>
              Crear factura
            </Button>
          </>
        }
      >
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-2 gap-4">
            <Controller
              control={control}
              name="supplierId"
              render={({ field }) => <Select label="Proveedor" options={supplierOptions} error={errors.supplierId?.message} {...field} />}
            />
            <Input label="NCF del proveedor" placeholder="B0100000001" {...register('supplierNcf')} />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-label text-slate-700">Productos</span>
              <Button type="button" size="sm" variant="ghost" icon={<Plus size={14} />} onClick={() => append({ itemId: '', quantity: 1, unitCost: 0 })}>
                Agregar línea
              </Button>
            </div>
            <div className="flex flex-col gap-2">
              {fields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-[1fr_100px_120px_32px] gap-2 items-start">
                  <Controller
                    control={control}
                    name={`items.${index}.itemId`}
                    render={({ field: f }) => <Select options={itemOptions} placeholder="Producto..." {...f} />}
                  />
                  <Input type="number" step="0.001" placeholder="Cant." {...register(`items.${index}.quantity`)} />
                  <Input type="number" step="0.0001" placeholder="Costo" {...register(`items.${index}.unitCost`)} />
                  <button type="button" className="p-2 text-slate-400 hover:text-danger-text" onClick={() => remove(index)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
            {errors.items?.message && <p className="mt-1 text-caption text-danger-text">{errors.items.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Retención ISR" type="number" step="0.01" {...register('isrRetention')} />
            <Input label="Retención ITBIS" type="number" step="0.01" {...register('itbisRetention')} />
          </div>
          <Input label="Notas" {...register('notes')} />
        </form>
      </Modal>

      <Modal
        open={!!payTarget}
        onClose={() => setPayTarget(null)}
        title="Registrar pago"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPayTarget(null)}>
              Cancelar
            </Button>
            <Button loading={addPayment.isPending} onClick={payForm.handleSubmit(onPay)}>
              Registrar
            </Button>
          </>
        }
      >
        <form className="flex flex-col gap-4" onSubmit={payForm.handleSubmit(onPay)}>
          <p className="text-body text-slate-500">
            Saldo pendiente: <span className="font-semibold text-slate-950">{payTarget && formatDOP(payTarget.balance)}</span>
          </p>
          <Input label="Monto" type="number" step="0.01" error={payForm.formState.errors.amount?.message} {...payForm.register('amount')} />
          <Input label="Método" placeholder="transfer / cash / check" {...payForm.register('method')} />
          <Input label="Referencia" {...payForm.register('reference')} />
        </form>
      </Modal>

      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Factura — ${detail?.supplierName ?? ''}`} size="lg">
        {detail && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              {detail.items.map(i => (
                <div key={i.purchaseInvoiceItemId} className="flex justify-between text-body">
                  <span>
                    {i.itemName} × {i.quantity}
                  </span>
                  <span>{formatDOP(i.quantity * i.unitCost)}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-1 pt-2 border-t border-border text-body">
              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal</span>
                <span>{formatDOP(detail.subtotal)}</span>
              </div>
              {(detail.isrRetention > 0 || detail.itbisRetention > 0) && (
                <div className="flex justify-between text-slate-500">
                  <span>Retenciones (ISR + ITBIS)</span>
                  <span>-{formatDOP(detail.isrRetention + detail.itbisRetention)}</span>
                </div>
              )}
              <div className="flex justify-between text-subhead">
                <span>Neto a pagar</span>
                <span>{formatDOP(detail.netPayable)}</span>
              </div>
            </div>
            {detail.payments.length > 0 && (
              <div className="pt-2 border-t border-border">
                <p className="text-label text-slate-500 mb-2">Pagos</p>
                {detail.payments.map(p => (
                  <div key={p.purchaseInvoicePaymentId} className="flex justify-between text-body">
                    <span>
                      {formatDate(p.paidAt)} — {p.method} {p.reference ? `(${p.reference})` : ''}
                    </span>
                    <span>{formatDOP(p.amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
