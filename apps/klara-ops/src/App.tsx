import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { KlaraToaster } from '@klara/ui';
import { useAuthStore } from './stores/auth.store';
import { LoginPage } from './pages/LoginPage';
import { KanbanPage } from './pages/KanbanPage';
import { BarcodePage } from './pages/BarcodePage';
import { OpsLayout } from './layout/OpsLayout';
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

// Solo dos páginas — kanban y escáner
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
                  <OpsLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<KanbanPage />} />
              <Route path="/escanear" element={<BarcodePage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AppShellGate>
      <KlaraToaster />
    </QueryClientProvider>
  );
}
