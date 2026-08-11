import { NavLink, Outlet } from 'react-router-dom';
import { Avatar, cn } from '@klara/ui';
import {
  Boxes,
  Building2,
  CreditCard,
  FileStack,
  Hash,
  LayoutGrid,
  LogOut,
  Package,
  Percent,
  Receipt,
  ShoppingCart,
  Tags,
  Truck,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { useAuthStore } from '../stores/auth.store';

export interface AdminNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export interface AdminNavSection {
  title: string;
  items: AdminNavItem[];
}

// Las etapas de Inventario/Compras/Facturación van agregando secciones aquí a
// medida que se implementan — mantiene el sidebar sincronizado con las rutas
// reales en App.tsx (nada de links a páginas que todavía no existen).
export const navSections: AdminNavSection[] = [
  {
    title: 'Inventario',
    items: [
      { to: '/inventario/productos', label: 'Productos', icon: Package },
      { to: '/inventario/categorias', label: 'Categorías', icon: Tags },
      { to: '/inventario/proveedores', label: 'Proveedores', icon: Truck },
      { to: '/inventario/entradas', label: 'Entradas', icon: Boxes },
    ],
  },
  {
    title: 'Compras',
    items: [
      { to: '/compras/ordenes', label: 'Órdenes de compra', icon: ShoppingCart },
      { to: '/compras/facturas', label: 'Facturas de compra', icon: Receipt },
      { to: '/compras/gastos-menores', label: 'Gastos menores', icon: Wallet },
    ],
  },
  {
    title: 'Facturación',
    items: [
      { to: '/facturacion/documentos', label: 'Facturas y recibos', icon: FileStack },
      { to: '/facturacion/series', label: 'Series fiscales', icon: Hash },
      { to: '/facturacion/impuestos', label: 'Impuestos', icon: Percent },
      { to: '/facturacion/metodos-pago', label: 'Métodos de pago', icon: CreditCard },
      { to: '/facturacion/datos-fiscales', label: 'Datos fiscales', icon: Building2 },
    ],
  },
];

export function AdminLayout() {
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex items-center gap-2.5 px-3 py-2 rounded-btn text-body font-medium transition-colors',
      isActive ? 'bg-primary-bg text-primary-text' : 'text-slate-500 hover:bg-surface hover:text-slate-950'
    );

  return (
    <div className="flex h-screen">
      <aside className="w-60 shrink-0 border-r border-border bg-white flex flex-col overflow-y-auto">
        <div className="flex items-center gap-2 px-5 py-5">
          <div className="w-8 h-8 rounded-box bg-primary-bg flex items-center justify-center">
            <span className="text-subhead text-primary">K</span>
          </div>
          <span className="text-subhead text-slate-950">
            Kla<span className="text-primary">ra</span> Admin
          </span>
        </div>

        <nav className="flex-1 px-3 flex flex-col gap-4">
          <NavLink to="/" end className={linkClass}>
            <LayoutGrid size={18} />
            Dashboard
          </NavLink>

          {navSections.map(section => (
            <div key={section.title}>
              <p className="px-3 mb-1 text-caption font-semibold uppercase tracking-wide text-slate-400">
                {section.title}
              </p>
              <div className="flex flex-col gap-0.5">
                {section.items.map(item => (
                  <NavLink key={item.to} to={item.to} className={linkClass}>
                    <item.icon size={18} />
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="flex items-center justify-between px-4 py-4 border-t border-border">
          <div className="flex items-center gap-2 min-w-0">
            {user && <Avatar name={user.fullName} imageUrl={user.avatarUrl} size="sm" />}
            <span className="text-body text-slate-700 truncate">{user?.fullName}</span>
          </div>
          <button
            onClick={logout}
            className="p-2 rounded-btn text-slate-400 hover:bg-danger-bg hover:text-danger-text transition-colors"
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto bg-surface">
        <Outlet />
      </main>
    </div>
  );
}
