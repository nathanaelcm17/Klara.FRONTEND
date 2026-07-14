import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { Button, Input } from '@klara/ui';
import { Building2, Lock, Mail } from 'lucide-react';
import { klaraToast } from '@klara/ui';
import { useLogin } from './useLogin';

const loginSchema = z.object({
  tenantSlug: z.string().min(2, 'Requerido'),
  email: z.string().email('Correo inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const navigate = useNavigate();
  const { mutate, isPending } = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  function onSubmit(values: LoginFormValues) {
    mutate(values, {
      onSuccess: () => navigate('/'),
      onError: (err: Error) => klaraToast.error(err.message),
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Input
        label="Empresa"
        placeholder="mi-lavanderia"
        icon={<Building2 size={16} />}
        error={errors.tenantSlug?.message}
        {...register('tenantSlug')}
      />
      <Input
        label="Correo"
        type="email"
        placeholder="tucorreo@empresa.com"
        icon={<Mail size={16} />}
        error={errors.email?.message}
        {...register('email')}
      />
      <Input
        label="Contraseña"
        type="password"
        placeholder="••••••••"
        icon={<Lock size={16} />}
        error={errors.password?.message}
        {...register('password')}
      />
      <Button type="submit" loading={isPending} className="w-full mt-2">
        Iniciar sesión
      </Button>
    </form>
  );
}
