import { useMutation } from '@tanstack/react-query';
import { authApi, tenantApi } from '@klara/api-client';
import type { LoginDto } from '@klara/api-client';
import { useAuthStore } from '../../stores/auth.store';
import { useConfigStore } from '../../stores/config.store';

export function useLogin() {
  const login = useAuthStore(s => s.login);
  const setConfig = useConfigStore(s => s.setConfig);
  const setLoading = useConfigStore(s => s.setLoading);

  return useMutation({
    mutationFn: (dto: LoginDto) => authApi.login(dto),
    onSuccess: async result => {
      login(result, result.user);
      setLoading(true);
      try {
        const config = await tenantApi.getConfig();
        setConfig(config);
      } finally {
        setLoading(false);
      }
    },
  });
}
