import { cn } from '../utils/cn';

type StatusType = 'success' | 'process' | 'warning' | 'danger' | 'neutral';

const STATUS_CONFIG: Record<StatusType, { label: string; dot: string; classes: string }> = {
  success: { label: 'Lista', dot: 'bg-green-500', classes: 'bg-success-bg text-success-text' },
  process: { label: 'En producción', dot: 'bg-blue-500', classes: 'bg-process-bg text-process-text' },
  warning: { label: 'Express', dot: 'bg-amber-500', classes: 'bg-warning-bg text-warning-text' },
  danger: { label: 'Vencido', dot: 'bg-red-500', classes: 'bg-danger-bg text-danger-text' },
  neutral: { label: 'Borrador', dot: 'bg-slate-400', classes: 'bg-neutral-bg text-neutral-text' },
};

interface StatusBadgeProps {
  status: StatusType;
  label?: string;
  className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-pill text-caption font-semibold',
        config.classes,
        className
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full', config.dot)} />
      {label ?? config.label}
    </span>
  );
}
