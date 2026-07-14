import { cn } from '@klara/ui';
import { Bell, X } from 'lucide-react';

interface NotificationsPanelProps {
  open: boolean;
  onClose: () => void;
}

export function NotificationsPanel({ open, onClose }: NotificationsPanelProps) {
  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-slate-950/30" onClick={onClose} />}
      <aside
        className={cn(
          'fixed top-0 right-0 z-50 h-full w-80 bg-white border-l border-border shadow-modal transition-transform duration-200',
          open ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Bell size={18} className="text-primary" />
            <h2 className="text-subhead text-slate-950">Notificaciones</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-btn text-slate-400 hover:text-slate-700 hover:bg-surface">
            <X size={18} />
          </button>
        </div>
        <div className="p-5 text-body text-slate-500">No hay notificaciones nuevas.</div>
      </aside>
    </>
  );
}
