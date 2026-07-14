// Pill de categoría estilo AkiDoc (chips de especialidad)
import { cn } from '../utils/cn';

interface CategoryPillProps {
  label: string;
  icon?: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}

export function CategoryPill({ label, icon, active, onClick }: CategoryPillProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-pill text-label transition-colors duration-150',
        active
          ? 'bg-primary-bg border border-primary-light text-primary-text font-semibold'
          : 'bg-white border border-border text-slate-700 hover:border-border-strong'
      )}
    >
      {icon}
      {label}
    </button>
  );
}
