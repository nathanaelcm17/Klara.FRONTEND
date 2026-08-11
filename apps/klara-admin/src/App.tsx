import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { KlaraToaster } from '@klara/ui';
import { useAuthStore } from './stores/auth.store';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { ProductsPage } from './pages/ProductsPage';
import { SuppliersPage } from './pages/SuppliersPage';
import { InventoryEntriesPage } from './pages/InventoryEntriesPage';
import { PurchaseOrdersPage } from './pages/PurchaseOrdersPage';
import { PurchaseInvoicesPage } from './pages/PurchaseInvoicesPage';
import { MinorExpensesPage } from './pages/MinorExpensesPage';
import { FiscalProfilePage } from './pages/FiscalProfilePage';
import { TaxesPage } from './pages/TaxesPage';
import { PaymentMethodsPage } from './pages/PaymentMethodsPage';
import { FiscalSeriesPage } from './pages/FiscalSeriesPage';
import { BillingDocumentsPage } from './pages/BillingDocumentsPage';
import { AdminLayout } from './layout/AdminLayout';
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
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<DashboardPage />} />
              <Route path="/inventario/productos" element={<ProductsPage />} />
              <Route path="/inventario/categorias" element={<CategoriesPage />} />
              <Route path="/inventario/proveedores" element={<SuppliersPage />} />
              <Route path="/inventario/entradas" element={<InventoryEntriesPage />} />
              <Route path="/compras/ordenes" element={<PurchaseOrdersPage />} />
              <Route path="/compras/facturas" element={<PurchaseInvoicesPage />} />
              <Route path="/compras/gastos-menores" element={<MinorExpensesPage />} />
              <Route path="/facturacion/datos-fiscales" element={<FiscalProfilePage />} />
              <Route path="/facturacion/series" element={<FiscalSeriesPage />} />
              <Route path="/facturacion/impuestos" element={<TaxesPage />} />
              <Route path="/facturacion/metodos-pago" element={<PaymentMethodsPage />} />
              <Route path="/facturacion/documentos" element={<BillingDocumentsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AppShellGate>
      <KlaraToaster />
    </QueryClientProvider>
  );
}
