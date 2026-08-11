import { useEffect, useState } from 'react';
import { tenantApi } from '@klara/api-client';
import { useAuthStore } from '../stores/auth.store';
import { useConfigStore } from '../stores/config.store';

export function AppShellGate({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const refreshToken = useAuthStore(s => s.refreshToken);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      setReady(false);

      const configStore = useConfigStore.getState();
      const authStore = useAuthStore.getState();

      if (!isAuthenticated || !refreshToken) {
        configStore.clearConfig();
        if (!cancelled) setReady(true);
        return;
      }

      configStore.setLoading(true);
      try {
        const config = await tenantApi.getConfig();
        configStore.setConfig(config);
      } catch {
        authStore.logout();
        configStore.clearConfig();
      } finally {
        configStore.setLoading(false);
        if (!cancelled) setReady(true);
      }
    };

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, refreshToken]);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-body text-slate-500">Cargando sesión...</p>
      </div>
    );
  }

  return <>{children}</>;
}
