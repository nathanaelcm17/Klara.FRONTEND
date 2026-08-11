import { forwardRef, useId } from 'react';
import { cn } from '../utils/cn';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, placeholder = 'Seleccionar...', className, id, ...props }, ref) => {
    const generatedId = useId();
    const selectId = id ?? props.name ?? `select-${generatedId}`;
    const errorId = `${selectId}-error`;
    const describedBy = [props['aria-describedby'], error ? errorId : null].filter(Boolean).join(' ') || undefined;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={selectId} className="text-label text-slate-700 mb-1 block">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={cn(
            'w-full border rounded-btn px-3 py-2 text-body outline-none transition-colors bg-white',
            'border-border focus:border-primary focus:ring-2 focus:ring-primary-bg',
            error && 'border-danger-border focus:border-danger-border focus:ring-danger-bg',
            className
          )}
          aria-invalid={error ? 'true' : props['aria-invalid']}
          aria-describedby={describedBy}
          {...props}
        >
          <option value="">{placeholder}</option>
          {options.map(opt => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && (
          <p id={errorId} className="mt-1 text-caption text-danger-text" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
