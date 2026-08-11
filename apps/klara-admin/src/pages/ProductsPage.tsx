import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Modal, Select, StatusBadge, Table, klaraToast, formatDOP, type TableColumn } from '@klara/ui';
import { Plus, Trash2 } from 'lucide-react';
import type { CatalogItem } from '@klara/api-client';
import { useCategories } from '../features/catalog/useCategories';
import { useCreateItem, useDeleteItem, useItems, useUpdateItem } from '../features/catalog/useItems';
import { useSuppliers } from '../features/inventory/useSuppliers';
import { handleFormMutationError } from '../lib/formError';

const schema = z.object({
  categoryId: z.string().optional(),
  name: z.string().min(1, 'Requerido').max(200),
  description: z.string().optional(),
  price: z.coerce.number().min(0, 'No puede ser negativo'),
  isService: z.boolean().default(false),
  trackStock: z.boolean().default(false),
  minStock: z.coerce.number().min(0).optional().or(z.literal('')),
  maxStock: z.coerce.number().min(0).optional().or(z.literal('')),
  defaultSupplierId: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function ProductsPage() {
  const { data: items, isLoading, isError, refetch } = useItems();
  const { data: categories } = useCategories();
  const { data: suppliers } = useSuppliers();
  const createItem = useCreateItem();
  const updateItem = useUpdateItem();
  const deleteItem = useDeleteItem();

  const [editing, setEditing] = useState<CatalogItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { isService: false, trackStock: false },
  });

  const trackStock = watch('trackStock');

  function openCreate() {
    setEditing(null);
    reset({ categoryId: '', name: '', description: '', price: 0, isService: false, trackStock: false, minStock: '', maxStock: '', defaultSupplierId: '' });
    setModalOpen(true);
  }

  function openEdit(item: CatalogItem) {
    setEditing(item);
    reset({
      categoryId: item.categoryId ?? '',
      name: item.name,
      description: item.description ?? '',
      price: item.price,
      isService: item.isService,
      trackStock: item.trackStock,
      minStock: item.minStock ?? '',
      maxStock: item.maxStock ?? '',
      defaultSupplierId: item.defaultSupplierId ?? '',
    });
    setModalOpen(true);
  }

  function onSubmit(values: FormValues) {
    const dto = {
      categoryId: values.categoryId || null,
      name: values.name,
      description: values.description || null,
      price: values.price,
      isService: values.isService,
      trackStock: values.trackStock,
      minStock: values.minStock === '' ? null : Number(values.minStock),
      maxStock: values.maxStock === '' ? null : Number(values.maxStock),
      defaultSupplierId: values.defaultSupplierId || null,
    };
    if (editing) {
      updateItem.mutate(
        { id: editing.itemId, dto: { ...dto, isActive: true } },
        {
          onSuccess: () => {
            klaraToast.success('Producto actualizado');
            setModalOpen(false);
          },
          onError: err => handleFormMutationError<FormValues>(err, setError),
        }
      );
    } else {
      createItem.mutate(dto, {
        onSuccess: () => {
          klaraToast.success('Producto creado');
          setModalOpen(false);
        },
        onError: err => handleFormMutationError<FormValues>(err, setError),
      });
    }
  }

  function onDelete() {
    if (!editing) return;
    deleteItem.mutate(editing.itemId, {
      onSuccess: () => {
        klaraToast.success('Producto eliminado');
        setModalOpen(false);
      },
      onError: err => handleFormMutationError(err),
    });
  }

  const columns: TableColumn<CatalogItem>[] = [
    { key: 'name', header: 'Nombre', render: i => <span className="font-semibold">{i.name}</span> },
    { key: 'price', header: 'Precio', render: i => formatDOP(i.price), align: 'right' },
    {
      key: 'stock',
      header: 'Stock',
      align: 'right',
      render: i =>
        i.trackStock ? (
          <span className={i.minStock != null && i.currentStock <= i.minStock ? 'text-danger-text font-semibold' : ''}>
            {i.currentStock}
          </span>
        ) : (
          <span className="text-slate-400">—</span>
        ),
    },
    { key: 'costAvg', header: 'Costo prom.', render: i => (i.trackStock ? formatDOP(i.costAvg) : '—'), align: 'right' },
    {
      key: 'type',
      header: 'Tipo',
      render: i => <StatusBadge status={i.isService ? 'process' : 'neutral'} label={i.isService ? 'Servicio' : 'Producto'} />,
    },
  ];

  const categoryOptions = (categories ?? []).map(c => ({ value: c.categoryId, label: c.name }));
  const supplierOptions = (suppliers ?? []).map(s => ({ value: s.supplierId, label: s.name }));

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-heading text-slate-950">Productos</h1>
          <p className="text-body text-slate-500">Catálogo de productos y servicios, con control de stock opcional.</p>
        </div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>
          Nuevo producto
        </Button>
      </div>

      <Table
        columns={columns}
        rows={items ?? []}
        rowKey={i => i.itemId}
        loading={isLoading}
        errorMessage={isError ? 'No se pudo cargar el catálogo de productos.' : undefined}
        onRetry={isError ? () => refetch() : undefined}
        emptyMessage="No hay productos registrados"
        onRowClick={openEdit}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar producto' : 'Nuevo producto'}
        size="lg"
        footer={
          <>
            {editing && (
              <Button variant="danger" icon={<Trash2 size={16} />} loading={deleteItem.isPending} onClick={onDelete}>
                Eliminar
              </Button>
            )}
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button loading={createItem.isPending || updateItem.isPending} onClick={handleSubmit(onSubmit)}>
              Guardar
            </Button>
          </>
        }
      >
        <form className="grid grid-cols-2 gap-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="col-span-2">
            <Input label="Nombre" error={errors.name?.message} {...register('name')} />
          </div>
          <Controller
            control={control}
            name="categoryId"
            render={({ field }) => <Select label="Categoría" options={categoryOptions} {...field} />}
          />
          <Input label="Precio" type="number" step="0.01" error={errors.price?.message} {...register('price')} />

          <label className="flex items-center gap-2 text-body text-slate-700">
            <input type="checkbox" {...register('isService')} />
            Es un servicio (no maneja stock)
          </label>
          <label className="flex items-center gap-2 text-body text-slate-700">
            <input type="checkbox" {...register('trackStock')} />
            Rastrear inventario
          </label>

          {trackStock && (
            <>
              <Input label="Stock mínimo" type="number" step="0.001" {...register('minStock')} />
              <Input label="Stock máximo" type="number" step="0.001" {...register('maxStock')} />
              <Controller
                control={control}
                name="defaultSupplierId"
                render={({ field }) => <Select label="Proveedor por defecto" options={supplierOptions} {...field} />}
              />
            </>
          )}

          <div className="col-span-2">
            <Input label="Descripción" {...register('description')} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
