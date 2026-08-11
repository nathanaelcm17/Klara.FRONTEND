import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Modal, StatusBadge, Table, klaraToast, type TableColumn } from '@klara/ui';
import { Plus, Trash2 } from 'lucide-react';
import type { CatalogCategory } from '@klara/api-client';
import { useCategories, useCreateCategory, useDeleteCategory, useUpdateCategory } from '../features/catalog/useCategories';
import { handleFormMutationError } from '../lib/formError';

const schema = z.object({
  name: z.string().min(1, 'Requerido').max(100),
  icon: z.string().optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

type FormValues = z.infer<typeof schema>;

export function CategoriesPage() {
  const { data: categories, isLoading, isError, refetch } = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const [editing, setEditing] = useState<CatalogCategory | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  function openCreate() {
    setEditing(null);
    reset({ name: '', icon: '', sortOrder: (categories?.length ?? 0) + 1 });
    setModalOpen(true);
  }

  function openEdit(category: CatalogCategory) {
    setEditing(category);
    reset({ name: category.name, icon: category.icon ?? '', sortOrder: category.sortOrder });
    setModalOpen(true);
  }

  function onSubmit(values: FormValues) {
    const dto = { name: values.name, icon: values.icon || null, sortOrder: values.sortOrder };
    if (editing) {
      updateCategory.mutate(
        { id: editing.categoryId, dto: { ...dto, isActive: true } },
        {
          onSuccess: () => {
            klaraToast.success('Categoría actualizada');
            setModalOpen(false);
          },
          onError: err => handleFormMutationError<FormValues>(err, setError),
        }
      );
    } else {
      createCategory.mutate(dto, {
        onSuccess: () => {
          klaraToast.success('Categoría creada');
          setModalOpen(false);
        },
        onError: err => handleFormMutationError<FormValues>(err, setError),
      });
    }
  }

  function onDelete() {
    if (!editing) return;
    deleteCategory.mutate(editing.categoryId, {
      onSuccess: () => {
        klaraToast.success('Categoría eliminada');
        setModalOpen(false);
      },
      onError: err => handleFormMutationError(err),
    });
  }

  const columns: TableColumn<CatalogCategory>[] = [
    { key: 'icon', header: '', render: c => <span className="text-lg">{c.icon || '📁'}</span>, className: 'w-10' },
    { key: 'name', header: 'Nombre', render: c => <span className="font-semibold">{c.name}</span> },
    { key: 'sortOrder', header: 'Orden', render: c => c.sortOrder, align: 'right' },
    { key: 'status', header: 'Estado', render: () => <StatusBadge status="success" label="Activa" /> },
  ];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-heading text-slate-950">Categorías</h1>
          <p className="text-body text-slate-500">Organiza el catálogo de productos y servicios.</p>
        </div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>
          Nueva categoría
        </Button>
      </div>

      <Table
        columns={columns}
        rows={categories ?? []}
        rowKey={c => c.categoryId}
        loading={isLoading}
        errorMessage={isError ? 'No se pudieron cargar las categorías.' : undefined}
        onRetry={isError ? () => refetch() : undefined}
        emptyMessage="No hay categorías registradas"
        onRowClick={openEdit}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar categoría' : 'Nueva categoría'}
        footer={
          <>
            {editing && (
              <Button variant="danger" icon={<Trash2 size={16} />} loading={deleteCategory.isPending} onClick={onDelete}>
                Eliminar
              </Button>
            )}
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button loading={createCategory.isPending || updateCategory.isPending} onClick={handleSubmit(onSubmit)}>
              Guardar
            </Button>
          </>
        }
      >
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
          <Input label="Nombre" placeholder="Ej: Detergentes" error={errors.name?.message} {...register('name')} />
          <Input label="Icono (emoji)" placeholder="🧴" error={errors.icon?.message} {...register('icon')} />
          <Input label="Orden" type="number" error={errors.sortOrder?.message} {...register('sortOrder')} />
        </form>
      </Modal>
    </div>
  );
}
