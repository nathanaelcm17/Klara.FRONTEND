import { NavLink, Outlet } from 'react-router-dom';
import { Avatar, cn } from '@klara/ui';
import { LayoutGrid, ScanLine, LogOut } from 'lucide-react';
import { useAuthStore } from '../stores/auth.store';

export function OpsLayout() {
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex flex-col items-center gap-1 flex-1 py-2 rounded-btn text-xs font-semibold transition-colors',
      isActive ? 'bg-primary-bg text-primary-text' : 'text-slate-500'
    );

  return (
    <div className="flex flex-col h-screen">
      <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-white">
        <span className="text-heading text-slate-950">
          Kla<span className="text-primary">ra</span> Ops
        </span>
        <div className="flex items-center gap-3">
          {user && <Avatar name={user.fullName} imageUrl={user.avatarUrl} size="sm" />}
          <button onClick={logout} className="p-2 rounded-btn text-slate-500 hover:bg-danger-bg hover:text-danger-text">
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>

      <nav className="flex border-t border-border bg-white px-2 py-1">
        <NavLink to="/" end className={navItemClass}>
          <LayoutGrid size={20} />
          Kanban
        </NavLink>
        <NavLink to="/escanear" className={navItemClass}>
          <ScanLine size={20} />
          Escanear
        </NavLink>
      </nav>
    </div>
  );
}
