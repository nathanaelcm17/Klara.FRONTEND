import { useState } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Modal, Select, StatusBadge, Table, klaraToast, formatDOP, formatDate, type TableColumn } from '@klara/ui';
import { Plus, Trash2 } from 'lucide-react';
import type { BillingDocument, BillingDocumentStatus } from '@klara/api-client';
import { useTaxes } from '../features/billing/useTaxes';
import { usePaymentMethods } from '../features/billing/usePaymentMethods';
import { useFiscalSeries } from '../features/billing/useFiscalSeries';
import {
  useAddBillingDocumentPayment,
  useBillingDocuments,
  useCreateBillingDocument,
  useCreateCreditNote,
  useEmitBillingDocument,
  useVoidBillingDocument,
} from '../features/billing/useBillingDocuments';
import { handleFormMutationError } from '../lib/formError';

const schema = z.object({
  documentKind: z.enum(['invoice', 'receipt']),
  customerName: z.string().optional(),
  customerPhone: z.string().optional(),
  notes: z.string().optional(),
  items: z
    .array(
      z.object({
        description: z.string().min(1, 'Requerido'),
        quantity: z.coerce.number().positive('Debe ser mayor a cero'),
        unitPrice: z.coerce.number().min(0, 'No puede ser negativo'),
        taxId: z.string().optional(),
      })
    )
    .min(1, 'Agrega al menos una línea'),
});

type FormValues = z.infer<typeof schema>;

const paymentSchema = z.object({ amount: z.coerce.number().positive('Debe ser mayor a cero'), paymentMethodId: z.string().min(1, 'Requerido') });
type PaymentFormValues = z.infer<typeof paymentSchema>;

const STATUS_LABELS: Record<BillingDocumentStatus, string> = { draft: 'Borrador', issued: 'Emitido', paid: 'Pagado', voided: 'Anulado' };
const STATUS_TONES: Record<BillingDocumentStatus, 'neutral' | 'process' | 'success' | 'danger'> = { draft: 'neutral', issued: 'process', paid: 'success', voided: 'danger' };
const KIND_LABELS: Record<string, string> = { invoice: 'Factura', receipt: 'Recibo', credit_note: 'Nota de crédito', debit_note: 'Nota de débito' };

export function BillingDocumentsPage() {
  const { data: documents, isLoading, isError, refetch } = useBillingDocuments();
  const { data: taxes } = useTaxes();
  const { data: paymentMethods } = usePaymentMethods();
  const { data: series } = useFiscalSeries();
  const createDoc = useCreateBillingDocument();
  const emitDoc = useEmitBillingDocument();
  const addPayment = useAddBillingDocumentPayment();
  const voidDoc = useVoidBillingDocument();
  const createCreditNote = useCreateCreditNote();

  const [modalOpen, setModalOpen] = useState(false);
  const [emitTarget, setEmitTarget] = useState<BillingDocument | null>(null);
  const [payTarget, setPayTarget] = useState<BillingDocument | null>(null);
  const [detail, setDetail] = useState<BillingDocument | null>(null);
  const [seriesChoice, setSeriesChoice] = useState('');

  const { register, control, handleSubmit, reset, setError, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { documentKind: 'invoice', items: [{ description: '', quantity: 1, unitPrice: 0, taxId: '' }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  const payForm = useForm<PaymentFormValues>({ resolver: zodResolver(paymentSchema) });

  function openCreate() {
    reset({ documentKind: 'invoice', customerName: '', customerPhone: '', notes: '', items: [{ description: '', quantity: 1, unitPrice: 0, taxId: '' }] });
    setModalOpen(true);
  }

  function onSubmit(values: FormValues) {
    createDoc.mutate(
      {
        documentKind: values.documentKind,
        customerName: values.customerName || null,
        customerPhone: values.customerPhone || null,
        notes: values.notes || null,
        items: values.items.map(i => ({ ...i, itemId: null, discountAmount: 0, taxId: i.taxId || null })),
      },
      {
        onSuccess: () => {
          klaraToast.success('Documento creado en borrador');
          setModalOpen(false);
        },
        onError: err => handleFormMutationError<FormValues>(err, setError),
      }
    );
  }

  function openEmit(doc: BillingDocument) {
    setSeriesChoice('');
    setEmitTarget(doc);
  }

  function onEmit() {
    if (!emitTarget) return;
    emitDoc.mutate(
      { id: emitTarget.billingDocumentId, dto: { fiscalSeriesId: seriesChoice || null } },
      {
        onSuccess: doc => {
          klaraToast.success(doc.ncf ? `Documento emitido — NCF ${doc.ncf}` : 'Documento emitido');
          setEmitTarget(null);
        },
        onError: err => handleFormMutationError(err),
      }
    );
  }

  function openPay(doc: BillingDocument) {
    payForm.reset({ amount: doc.balance, paymentMethodId: '' });
    setPayTarget(doc);
  }

  function onPay(values: PaymentFormValues) {
    if (!payTarget) return;
    addPayment.mutate(
      { id: payTarget.billingDocumentId, dto: { amount: values.amount, paymentMethodId: values.paymentMethodId } },
      {
        onSuccess: () => {
          klaraToast.success('Pago registrado');
          setPayTarget(null);
        },
        onError: err => handleFormMutationError<PaymentFormValues>(err, payForm.setError),
      }
    );
  }

  function onVoid(doc: BillingDocument) {
    voidDoc.mutate(
      { id: doc.billingDocumentId, reason: 'Anulado desde backoffice' },
      {
        onSuccess: () => klaraToast.success('Documento anulado'),
        onError: err => handleFormMutationError(err),
      }
    );
  }

  function onCreditNote(doc: BillingDocument) {
    createCreditNote.mutate(
      {
        id: doc.billingDocumentId,
        dto: {
          notes: `Nota de crédito sobre ${doc.documentNumber}`,
          items: doc.items.map(i => ({ itemId: i.itemId, description: i.description, quantity: i.quantity, unitPrice: i.unitPrice, discountAmount: 0, taxId: i.taxId })),
        },
      },
      {
        onSuccess: () => klaraToast.success('Nota de crédito creada en borrador — recuerda emitirla'),
        onError: err => handleFormMutationError(err),
      }
    );
  }

  const columns: TableColumn<BillingDocument>[] = [
    { key: 'number', header: 'Documento', render: d => <span className="font-semibold">{d.documentNumber}</span> },
    { key: 'kind', header: 'Tipo', render: d => KIND_LABELS[d.documentKind] ?? d.documentKind },
    { key: 'ncf', header: 'NCF', render: d => d.ncf ?? '—' },
    { key: 'customer', header: 'Cliente', render: d => d.customerName ?? 'Consumidor final' },
    { key: 'total', header: 'Total', render: d => formatDOP(d.total), align: 'right' },
    { key: 'balance', header: 'Saldo', render: d => formatDOP(d.balance), align: 'right' },
    { key: 'status', header: 'Estado', render: d => <StatusBadge status={STATUS_TONES[d.status]} label={STATUS_LABELS[d.status]} /> },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: d => (
        <div className="flex justify-end gap-2" onClick={e => e.stopPropagation()}>
          {d.status === 'draft' && (
            <Button size="sm" variant="secondary" onClick={() => openEmit(d)}>
              Emitir
            </Button>
          )}
          {d.status === 'issued' && d.balance > 0 && (
            <Button size="sm" variant="secondary" onClick={() => openPay(d)}>
              Cobrar
            </Button>
          )}
          {(d.status === 'issued' || d.status === 'paid') && d.documentKind === 'invoice' && (
            <Button size="sm" variant="secondary" onClick={() => onCreditNote(d)}>
              Nota de crédito
            </Button>
          )}
          {(d.status === 'draft' || d.status === 'issued') && (
            <Button size="sm" variant="danger" onClick={() => onVoid(d)}>
              Anular
            </Button>
          )}
        </div>
      ),
    },
  ];

  const taxOptions = (taxes ?? []).map(t => ({ value: t.taxId, label: `${t.name} (${(t.rate * 100).toFixed(0)}%)` }));
  const methodOptions = (paymentMethods ?? []).map(m => ({ value: m.paymentMethodId, label: m.name }));
  const seriesOptions = (series ?? [])
    .filter(s => s.isActive && s.remaining > 0)
    .map(s => ({ value: s.fiscalSeriesId, label: `${s.documentTypeCode} — ${s.prefix} (${s.remaining} disp.)` }));

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-heading text-slate-950">Facturas y recibos</h1>
          <p className="text-body text-slate-500">Documentos de venta — emitir consume un NCF y descuenta stock.</p>
        </div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>
          Nuevo documento
        </Button>
      </div>

      <Table
        columns={columns}
        rows={documents ?? []}
        rowKey={d => d.billingDocumentId}
        loading={isLoading}
        errorMessage={isError ? 'No se pudieron cargar los documentos de facturación.' : undefined}
        onRetry={isError ? () => refetch() : undefined}
        emptyMessage="No hay documentos de facturación registrados"
        onRowClick={setDetail}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nuevo documento"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button loading={createDoc.isPending} onClick={handleSubmit(onSubmit)}>
              Crear borrador
            </Button>
          </>
        }
      >
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-3 gap-4">
            <Controller
              control={control}
              name="documentKind"
              render={({ field }) => (
                <Select
                  label="Tipo"
                  options={[
                    { value: 'invoice', label: 'Factura' },
                    { value: 'receipt', label: 'Recibo (sin NCF)' },
                  ]}
                  {...field}
                />
              )}
            />
            <Input label="Cliente" placeholder="Consumidor final" {...register('customerName')} />
            <Input label="Teléfono" {...register('customerPhone')} />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-label text-slate-700">Líneas</span>
              <Button type="button" size="sm" variant="ghost" icon={<Plus size={14} />} onClick={() => append({ description: '', quantity: 1, unitPrice: 0, taxId: '' })}>
                Agregar línea
              </Button>
            </div>
            <div className="flex flex-col gap-2">
              {fields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-[1fr_80px_100px_140px_32px] gap-2 items-start">
                  <Input placeholder="Descripción (producto o servicio)" {...register(`items.${index}.description`)} />
                  <Input type="number" step="0.001" placeholder="Cant." {...register(`items.${index}.quantity`)} />
                  <Input type="number" step="0.01" placeholder="Precio" {...register(`items.${index}.unitPrice`)} />
                  <Controller control={control} name={`items.${index}.taxId`} render={({ field: f }) => <Select options={taxOptions} placeholder="Impuesto" {...f} />} />
                  <button type="button" className="p-2 text-slate-400 hover:text-danger-text" onClick={() => remove(index)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
            <p className="mt-1 text-caption text-slate-400">
              Estas líneas son de texto libre (sin vincular a inventario) — para ventas que descuenten stock, cóbralas desde el POS.
            </p>
            {errors.items?.message && <p className="mt-1 text-caption text-danger-text">{errors.items.message}</p>}
          </div>

          <Input label="Notas" {...register('notes')} />
        </form>
      </Modal>

      <Modal
        open={!!emitTarget}
        onClose={() => setEmitTarget(null)}
        title="Emitir documento"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEmitTarget(null)}>
              Cancelar
            </Button>
            <Button loading={emitDoc.isPending} onClick={onEmit}>
              Emitir
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <p className="text-body text-slate-500">
            Total: <span className="font-semibold text-slate-950">{emitTarget && formatDOP(emitTarget.total)}</span>
          </p>
          <Select
            label="Serie fiscal (opcional)"
            placeholder="Sin NCF — recibo interno"
            options={seriesOptions}
            value={seriesChoice}
            onChange={e => setSeriesChoice(e.target.value)}
          />
        </div>
      </Modal>

      <Modal
        open={!!payTarget}
        onClose={() => setPayTarget(null)}
        title="Registrar cobro"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPayTarget(null)}>
              Cancelar
            </Button>
            <Button loading={addPayment.isPending} onClick={payForm.handleSubmit(onPay)}>
              Cobrar
            </Button>
          </>
        }
      >
        <form className="flex flex-col gap-4" onSubmit={payForm.handleSubmit(onPay)}>
          <p className="text-body text-slate-500">
            Saldo pendiente: <span className="font-semibold text-slate-950">{payTarget && formatDOP(payTarget.balance)}</span>
          </p>
          <Input label="Monto" type="number" step="0.01" error={payForm.formState.errors.amount?.message} {...payForm.register('amount')} />
          <Controller
            control={payForm.control}
            name="paymentMethodId"
            render={({ field }) => <Select label="Método de pago" options={methodOptions} error={payForm.formState.errors.paymentMethodId?.message} {...field} />}
          />
        </form>
      </Modal>

      <Modal open={!!detail} onClose={() => setDetail(null)} title={`${detail ? KIND_LABELS[detail.documentKind] : ''} ${detail?.documentNumber ?? ''}`} size="lg">
        {detail && (
          <div className="flex flex-col gap-4">
            {detail.ncf && <p className="text-body font-mono text-slate-700">NCF: {detail.ncf}</p>}
            <div className="flex flex-col gap-2">
              {detail.items.map(i => (
                <div key={i.billingDocumentItemId} className="flex justify-between text-body">
                  <span>
                    {i.description} × {i.quantity}
                  </span>
                  <span>{formatDOP(i.lineTotal)}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-1 pt-2 border-t border-border text-body">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span>{formatDOP(detail.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Impuesto</span>
                <span>{formatDOP(detail.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-subhead">
                <span>Total</span>
                <span>{formatDOP(detail.total)}</span>
              </div>
            </div>
            {detail.payments.length > 0 && (
              <div className="pt-2 border-t border-border">
                <p className="text-label text-slate-500 mb-2">Pagos</p>
                {detail.payments.map(p => (
                  <div key={p.billingDocumentPaymentId} className="flex justify-between text-body">
                    <span>
                      {formatDate(p.paidAt)} — {p.paymentMethodName ?? 'N/D'}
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
