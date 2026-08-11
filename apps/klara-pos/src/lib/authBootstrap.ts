import { authApi, configureAuthSession } from '@klara/api-client';
import { useAuthStore } from '../stores/auth.store';
import { useConfigStore } from '../stores/config.store';

// Conecta el interceptor de axios (packages/api-client) con el auth.store de esta app.
configureAuthSession({
  onRefresh: async () => {
    const refreshToken = useAuthStore.getState().refreshToken;
    if (!refreshToken) throw new Error('No hay refresh token');
    const result = await authApi.refresh(refreshToken);
    useAuthStore.getState().login(result, result.user);
    return result;
  },
  onLogout: () => {
    useAuthStore.getState().logout();
    useConfigStore.getState().clearConfig();
    window.location.href = '/login';
  },
});
