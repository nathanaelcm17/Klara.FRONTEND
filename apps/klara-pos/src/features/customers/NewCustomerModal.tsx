import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { Button, Input, klaraToast } from '@klara/ui';
import { Modal } from '@klara/ui';
import { customersApi } from '@klara/api-client';
import type { Customer } from '@klara/api-client';
import { useConfigStore } from '../../stores/config.store';
import { DynamicField } from '../orders/DynamicField';
import { handleFormMutationError } from '../../lib/formError';

const schema = z.object({
  fullName: z.string().min(2, 'Requerido'),
  phone: z.string().min(10, 'Teléfono inválido'),
  email: z.string().email('Correo inválido').optional().or(z.literal('')),
  address: z.string().optional(),
  extensions: z.record(z.unknown()).optional(),
});

type FormValues = z.infer<typeof schema>;

interface NewCustomerModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (customer: Customer) => void;
}

export function NewCustomerModal({ open, onClose, onCreated }: NewCustomerModalProps) {
  const customerFields = useConfigStore(s => s.getFields('customer'));
  const methods = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: '', phone: '', email: '', address: '', extensions: {} },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (dto: FormValues) => customersApi.create(dto),
    onSuccess: customer => {
      klaraToast.success('Cliente creado');
      methods.reset();
      onCreated(customer);
    },
    onError: err => handleFormMutationError<FormValues>(err, methods.setError),
  });

  function onSubmit(values: FormValues) {
    mutate(values);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Nuevo cliente"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button loading={isPending} onClick={methods.handleSubmit(onSubmit)}>
            Guardar
          </Button>
        </>
      }
    >
      <FormProvider {...methods}>
        <form className="flex flex-col gap-4" onSubmit={methods.handleSubmit(onSubmit)}>
          <Input label="Nombre completo" error={methods.formState.errors.fullName?.message} {...methods.register('fullName')} />
          <Input label="Teléfono" error={methods.formState.errors.phone?.message} {...methods.register('phone')} />
          <Input label="Correo (opcional)" error={methods.formState.errors.email?.message} {...methods.register('email')} />
          <Input label="Dirección (opcional)" {...methods.register('address')} />
          {customerFields.map(field => (
            <DynamicField key={field.fieldKey} field={field} path={`extensions.${field.fieldKey}`} />
          ))}
        </form>
      </FormProvider>
    </Modal>
  );
}
