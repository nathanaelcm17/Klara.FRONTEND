import { useMutation } from '@tanstack/react-query';
import { authApi } from '@klara/api-client';
import type { LoginDto } from '@klara/api-client';
import { useAuthStore } from '../../stores/auth.store';

export function useLogin() {
  const login = useAuthStore(s => s.login);

  return useMutation({
    mutationFn: (dto: LoginDto) => authApi.login(dto),
    onSuccess: result => {
      login(result, result.user);
    },
  });
}
