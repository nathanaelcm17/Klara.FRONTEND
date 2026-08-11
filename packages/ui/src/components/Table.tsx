import { cn } from '../utils/cn';
import { Spinner } from './Spinner';

export interface TableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  align?: 'left' | 'right' | 'center';
  className?: string;
}

interface TableProps<T> {
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
}

const alignClass = { left: 'text-left', right: 'text-right', center: 'text-center' } as const;

export function Table<T>({
  columns,
  rows,
  rowKey,
  loading,
  errorMessage,
  onRetry,
  emptyMessage = 'Sin datos para mostrar',
  onRowClick,
}: TableProps<T>) {
  const isInteractive = Boolean(onRowClick);

  return (
    <div className="overflow-x-auto rounded-card border border-border bg-white">
      <table className="w-full min-w-[640px] border-collapse text-left">
        <thead>
          <tr className="border-b border-border">
            {columns.map(col => (
              <th
                key={col.key}
                className={cn('px-4 py-3 text-label text-slate-500', alignClass[col.align ?? 'left'])}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10 text-center">
                <Spinner className="mx-auto" />
              </td>
            </tr>
          ) : errorMessage ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10 text-center">
                <p className="text-body text-danger-text" role="status" aria-live="polite">
                  {errorMessage}
                </p>
                {onRetry && (
                  <button
                    onClick={onRetry}
                    type="button"
                    className="mt-2 text-caption text-primary font-semibold hover:underline"
                  >
                    Reintentar
                  </button>
                )}
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10 text-center text-body text-slate-500">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map(row => (
              <tr
                key={rowKey(row)}
                onClick={() => onRowClick?.(row)}
                onKeyDown={event => {
                  if (!isInteractive) return;
                  if (event.key !== 'Enter' && event.key !== ' ') return;

                  event.preventDefault();
                  onRowClick?.(row);
                }}
                tabIndex={isInteractive ? 0 : undefined}
                className={cn(
                  'border-b border-border last:border-0 transition-colors',
                  isInteractive && 'cursor-pointer hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-bg'
                )}
              >
                {columns.map(col => (
                  <td key={col.key} className={cn('px-4 py-3 text-body text-slate-950', alignClass[col.align ?? 'left'], col.className)}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
