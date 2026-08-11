import { useState } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Modal, Select, StatusBadge, Table, klaraToast, formatDOP, formatDate, type TableColumn } from '@klara/ui';
import { Plus, Trash2 } from 'lucide-react';
import type { PurchaseOrder, PurchaseOrderStatus } from '@klara/api-client';
import { useItems } from '../features/catalog/useItems';
import { useSuppliers } from '../features/inventory/useSuppliers';
import {
  useCancelPurchaseOrder,
  useConvertPurchaseOrderToInvoice,
  useCreatePurchaseOrder,
  useIssuePurchaseOrder,
  usePurchaseOrders,
} from '../features/purchasing/usePurchaseOrders';
import { handleFormMutationError } from '../lib/formError';

const schema = z.object({
  supplierId: z.string().min(1, 'Selecciona un proveedor'),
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

const STATUS_LABELS: Record<PurchaseOrderStatus, string> = {
  draft: 'Borrador',
  issued: 'Emitida',
  invoiced: 'Facturada',
  canceled: 'Cancelada',
};

const STATUS_TONES: Record<PurchaseOrderStatus, 'neutral' | 'process' | 'success' | 'danger'> = {
  draft: 'neutral',
  issued: 'process',
  invoiced: 'success',
  canceled: 'danger',
};

export function PurchaseOrdersPage() {
  const { data: orders, isLoading, isError, refetch } = usePurchaseOrders();
  const { data: suppliers } = useSuppliers();
  const { data: items } = useItems();
  const createOrder = useCreatePurchaseOrder();
  const issueOrder = useIssuePurchaseOrder();
  const cancelOrder = useCancelPurchaseOrder();
  const convertToInvoice = useConvertPurchaseOrderToInvoice();

  const [modalOpen, setModalOpen] = useState(false);
  const [detail, setDetail] = useState<PurchaseOrder | null>(null);

  const { register, control, handleSubmit, reset, setError, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { items: [{ itemId: '', quantity: 1, unitCost: 0 }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  function openCreate() {
    reset({ supplierId: '', notes: '', items: [{ itemId: '', quantity: 1, unitCost: 0 }] });
    setModalOpen(true);
  }

  function onSubmit(values: FormValues) {
    createOrder.mutate(
      { supplierId: values.supplierId, notes: values.notes || null, items: values.items },
      {
        onSuccess: () => {
          klaraToast.success('Orden de compra creada');
          setModalOpen(false);
        },
        onError: err => handleFormMutationError<FormValues>(err, setError),
      }
    );
  }

  function onIssue(order: PurchaseOrder) {
    issueOrder.mutate(order.purchaseOrderId, {
      onSuccess: () => klaraToast.success('Orden emitida'),
      onError: err => handleFormMutationError(err),
    });
  }

  function onCancel(order: PurchaseOrder) {
    cancelOrder.mutate(order.purchaseOrderId, {
      onSuccess: () => klaraToast.success('Orden cancelada'),
      onError: err => handleFormMutationError(err),
    });
  }

  function onConvert(order: PurchaseOrder) {
    convertToInvoice.mutate(order, {
      onSuccess: () => klaraToast.success('Factura de compra creada a partir de la orden'),
      onError: err => handleFormMutationError(err),
    });
  }

  const columns: TableColumn<PurchaseOrder>[] = [
    { key: 'supplier', header: 'Proveedor', render: o => <span className="font-semibold">{o.supplierName}</span> },
    { key: 'date', header: 'Fecha', render: o => formatDate(o.orderDate) },
    { key: 'total', header: 'Total', render: o => formatDOP(o.total), align: 'right' },
    { key: 'status', header: 'Estado', render: o => <StatusBadge status={STATUS_TONES[o.status]} label={STATUS_LABELS[o.status]} /> },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: o => (
        <div className="flex justify-end gap-2" onClick={e => e.stopPropagation()}>
          {o.status === 'draft' && (
            <Button size="sm" variant="secondary" onClick={() => onIssue(o)}>
              Emitir
            </Button>
          )}
          {o.status === 'issued' && (
            <Button size="sm" variant="secondary" onClick={() => onConvert(o)}>
              Convertir a factura
            </Button>
          )}
          {(o.status === 'draft' || o.status === 'issued') && (
            <Button size="sm" variant="danger" onClick={() => onCancel(o)}>
              Cancelar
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
          <h1 className="text-heading text-slate-950">Órdenes de compra</h1>
          <p className="text-body text-slate-500">Compromisos de compra con un proveedor, antes de convertirse en factura.</p>
        </div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>
          Nueva orden
        </Button>
      </div>

      <Table
        columns={columns}
        rows={orders ?? []}
        rowKey={o => o.purchaseOrderId}
        loading={isLoading}
        errorMessage={isError ? 'No se pudieron cargar las órdenes de compra.' : undefined}
        onRetry={isError ? () => refetch() : undefined}
        emptyMessage="No hay órdenes de compra registradas"
        onRowClick={setDetail}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nueva orden de compra"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button loading={createOrder.isPending} onClick={handleSubmit(onSubmit)}>
              Crear orden
            </Button>
          </>
        }
      >
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
          <Controller
            control={control}
            name="supplierId"
            render={({ field }) => <Select label="Proveedor" options={supplierOptions} error={errors.supplierId?.message} {...field} />}
          />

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

          <Input label="Notas" {...register('notes')} />
        </form>
      </Modal>

      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Orden — ${detail?.supplierName ?? ''}`} size="lg">
        {detail && (
          <div className="flex flex-col gap-3">
            {detail.items.map(i => (
              <div key={i.purchaseOrderItemId} className="flex justify-between text-body">
                <span>
                  {i.itemName} × {i.quantity}
                </span>
                <span>{formatDOP(i.quantity * i.unitCost)}</span>
              </div>
            ))}
            <div className="flex justify-between text-subhead pt-2 border-t border-border">
              <span>Total</span>
              <span>{formatDOP(detail.total)}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
