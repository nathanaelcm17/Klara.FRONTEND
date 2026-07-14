import { forwardRef } from 'react';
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
    const selectId = id ?? props.name;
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
          {...props}
        >
          <option value="">{placeholder}</option>
          {options.map(opt => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && <p className="mt-1 text-caption text-danger-text">{error}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';
