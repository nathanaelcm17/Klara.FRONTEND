import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Avatar, cn } from '@klara/ui';
import { Bell, LogOut, ShoppingCart, ClipboardList, Factory } from 'lucide-react';
import { useAuthStore } from '../stores/auth.store';
import { useConfigStore } from '../stores/config.store';
import { NotificationsPanel } from './NotificationsPanel';

export function POSLayout() {
  const [notifOpen, setNotifOpen] = useState(false);
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);
  const tenantName = useConfigStore(s => s.config?.tenant.name);
  const showProduction = useConfigStore(s => s.hasFeature('showProductionTab'));

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.getAttribute('contenteditable') === 'true';

      if (event.key === '/' && !isTyping) {
        event.preventDefault();
        document.getElementById('customer-search-input')?.focus();
      }

      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        const confirmButton = document.getElementById('confirm-order-button') as HTMLButtonElement | null;
        if (confirmButton && !confirmButton.disabled) {
          event.preventDefault();
          confirmButton.click();
        }
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'inline-flex items-center gap-2 px-4 py-2 rounded-btn text-sm font-semibold transition-colors',
      isActive ? 'bg-primary-bg text-primary-text' : 'text-slate-500 hover:bg-surface'
    );

  return (
    <div className="flex flex-col h-screen">
      <header className="flex items-center justify-between px-6 py-3 border-b border-border bg-white">
        <div className="flex items-center gap-6">
          <span className="text-heading text-slate-950">
            Klara<span className="text-primary">POS</span>
          </span>
          {tenantName && <span className="text-caption text-slate-400">{tenantName}</span>}
          <nav className="flex items-center gap-1">
            <NavLink to="/" end className={navItemClass}>
              <ShoppingCart size={16} />
              POS
            </NavLink>
            <NavLink to="/ordenes" className={navItemClass}>
              <ClipboardList size={16} />
              Órdenes
            </NavLink>
            {showProduction && (
              <NavLink to="/produccion" className={navItemClass}>
                <Factory size={16} />
                Producción
              </NavLink>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setNotifOpen(true)}
            className="p-2 rounded-btn text-slate-500 hover:bg-surface hover:text-slate-950 transition-colors"
          >
            <Bell size={18} />
          </button>
          {user && <Avatar name={user.fullName} imageUrl={user.avatarUrl} size="sm" />}
          <button
            onClick={logout}
            className="p-2 rounded-btn text-slate-500 hover:bg-danger-bg hover:text-danger-text transition-colors"
            title="Cerrar sesión"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>

      <NotificationsPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
    </div>
  );
}
