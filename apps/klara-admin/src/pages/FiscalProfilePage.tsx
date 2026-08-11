import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Card, Input, klaraToast, Textarea } from '@klara/ui';
import { useFiscalProfile, useUpsertFiscalProfile } from '../features/billing/useFiscalProfile';
import { handleFormMutationError } from '../lib/formError';

const schema = z.object({
  legalName: z.string().min(1, 'Requerido').max(200),
  taxIdNumber: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Correo inválido').optional().or(z.literal('')),
  invoiceFooter: z.string().optional(),
  voidWindowDays: z.coerce.number().min(0),
});

type FormValues = z.infer<typeof schema>;

export function FiscalProfilePage() {
  const { data: profile, isLoading } = useFiscalProfile();
  const upsert = useUpsertFiscalProfile();

  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { voidWindowDays: 3 },
  });

  useEffect(() => {
    if (profile) {
      reset({
        legalName: profile.legalName,
        taxIdNumber: profile.taxIdNumber ?? '',
        address: profile.address ?? '',
        phone: profile.phone ?? '',
        email: profile.email ?? '',
        invoiceFooter: profile.invoiceFooter ?? '',
        voidWindowDays: profile.voidWindowDays,
      });
    }
  }, [profile, reset]);

  function onSubmit(values: FormValues) {
    upsert.mutate(
      {
        legalName: values.legalName,
        taxIdNumber: values.taxIdNumber || null,
        address: values.address || null,
        phone: values.phone || null,
        email: values.email || null,
        invoiceFooter: values.invoiceFooter || null,
        voidWindowDays: values.voidWindowDays,
      },
      {
        onSuccess: () => klaraToast.success('Datos fiscales guardados'),
        onError: err => handleFormMutationError<FormValues>(err, setError),
      }
    );
  }

  if (isLoading) return null;

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-heading text-slate-950 mb-1">Datos fiscales</h1>
      <p className="text-body text-slate-500 mb-6">Información legal del negocio que aparece en las facturas.</p>

      <Card>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
          <Input label="Razón social" error={errors.legalName?.message} {...register('legalName')} />
          <Input label="RNC / RUC" {...register('taxIdNumber')} />
          <Input label="Dirección" {...register('address')} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Teléfono" {...register('phone')} />
            <Input label="Correo" type="email" error={errors.email?.message} {...register('email')} />
          </div>
          <Textarea label="Pie de página de factura" {...register('invoiceFooter')} />
          <Input label="Días para permitir anulación" type="number" {...register('voidWindowDays')} />
          <Button type="submit" className="self-start" loading={upsert.isPending}>
            Guardar
          </Button>
        </form>
      </Card>
    </div>
  );
}
