import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Modal, StatusBadge, Table, klaraToast, type TableColumn } from '@klara/ui';
import { Plus, Trash2 } from 'lucide-react';
import type { Supplier } from '@klara/api-client';
import { useCreateSupplier, useDeleteSupplier, useSuppliers, useUpdateSupplier } from '../features/inventory/useSuppliers';
import { handleFormMutationError } from '../lib/formError';

const schema = z.object({
  name: z.string().min(1, 'Requerido').max(200),
  documentType: z.string().optional(),
  documentNumber: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Correo inválido').optional().or(z.literal('')),
  address: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function SuppliersPage() {
  const { data: suppliers, isLoading, isError, refetch } = useSuppliers();
  const createSupplier = useCreateSupplier();
  const updateSupplier = useUpdateSupplier();
  const deleteSupplier = useDeleteSupplier();

  const [editing, setEditing] = useState<Supplier | null>(null);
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
    reset({ name: '', documentType: '', documentNumber: '', phone: '', email: '', address: '' });
    setModalOpen(true);
  }

  function openEdit(supplier: Supplier) {
    setEditing(supplier);
    reset({
      name: supplier.name,
      documentType: supplier.documentType ?? '',
      documentNumber: supplier.documentNumber ?? '',
      phone: supplier.phone ?? '',
      email: supplier.email ?? '',
      address: supplier.address ?? '',
    });
    setModalOpen(true);
  }

  function onSubmit(values: FormValues) {
    const dto = {
      name: values.name,
      documentType: values.documentType || null,
      documentNumber: values.documentNumber || null,
      phone: values.phone || null,
      email: values.email || null,
      address: values.address || null,
    };
    if (editing) {
      updateSupplier.mutate(
        { id: editing.supplierId, dto: { ...dto, isActive: true } },
        {
          onSuccess: () => {
            klaraToast.success('Proveedor actualizado');
            setModalOpen(false);
          },
          onError: err => handleFormMutationError<FormValues>(err, setError),
        }
      );
    } else {
      createSupplier.mutate(dto, {
        onSuccess: () => {
          klaraToast.success('Proveedor creado');
          setModalOpen(false);
        },
        onError: err => handleFormMutationError<FormValues>(err, setError),
      });
    }
  }

  function onDelete() {
    if (!editing) return;
    deleteSupplier.mutate(editing.supplierId, {
      onSuccess: () => {
        klaraToast.success('Proveedor eliminado');
        setModalOpen(false);
      },
      onError: err => handleFormMutationError(err),
    });
  }

  const columns: TableColumn<Supplier>[] = [
    { key: 'name', header: 'Nombre', render: s => <span className="font-semibold">{s.name}</span> },
    { key: 'document', header: 'RNC/Cédula', render: s => s.documentNumber ?? '—' },
    { key: 'phone', header: 'Teléfono', render: s => s.phone ?? '—' },
    { key: 'email', header: 'Correo', render: s => s.email ?? '—' },
    { key: 'status', header: 'Estado', render: () => <StatusBadge status="success" label="Activo" /> },
  ];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-heading text-slate-950">Proveedores</h1>
          <p className="text-body text-slate-500">Empresas o personas de quienes compras productos.</p>
        </div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>
          Nuevo proveedor
        </Button>
      </div>

      <Table
        columns={columns}
        rows={suppliers ?? []}
        rowKey={s => s.supplierId}
        loading={isLoading}
        errorMessage={isError ? 'No se pudieron cargar los proveedores.' : undefined}
        onRetry={isError ? () => refetch() : undefined}
        emptyMessage="No hay proveedores registrados"
        onRowClick={openEdit}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar proveedor' : 'Nuevo proveedor'}
        footer={
          <>
            {editing && (
              <Button variant="danger" icon={<Trash2 size={16} />} loading={deleteSupplier.isPending} onClick={onDelete}>
                Eliminar
              </Button>
            )}
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button loading={createSupplier.isPending || updateSupplier.isPending} onClick={handleSubmit(onSubmit)}>
              Guardar
            </Button>
          </>
        }
      >
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
          <Input label="Nombre" error={errors.name?.message} {...register('name')} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Tipo de documento" placeholder="rnc / cedula" {...register('documentType')} />
            <Input label="Número de documento" {...register('documentNumber')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Teléfono" {...register('phone')} />
            <Input label="Correo" type="email" error={errors.email?.message} {...register('email')} />
          </div>
          <Input label="Dirección" {...register('address')} />
        </form>
      </Modal>
    </div>
  );
}
