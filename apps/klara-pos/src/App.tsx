import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { KlaraToaster } from '@klara/ui';
import { useAuthStore } from './stores/auth.store';
import { LoginPage } from './pages/LoginPage';
import { POSPage } from './pages/POSPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProductionPage } from './pages/ProductionPage';
import { POSLayout } from './layout/POSLayout';
import { AppShellGate } from './components/AppShellGate';
import './lib/authBootstrap';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
});

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuth = useAuthStore(s => s.isAuthenticated);
  return isAuth ? <>{children}</> : <Navigate to="/login" replace />;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppShellGate>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              element={
                <ProtectedRoute>
                  <POSLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<POSPage />} />
              <Route path="/ordenes" element={<OrdersPage />} />
              <Route path="/produccion" element={<ProductionPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AppShellGate>
      <KlaraToaster />
    </QueryClientProvider>
  );
}
