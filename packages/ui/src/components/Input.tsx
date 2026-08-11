import { forwardRef, useId } from 'react';
import { cn } from '../utils/cn';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  suffix?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, suffix, className, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? props.name ?? `input-${generatedId}`;
    const errorId = `${inputId}-error`;
    const describedBy = [props['aria-describedby'], error ? errorId : null].filter(Boolean).join(' ') || undefined;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="text-label text-slate-700 mb-1 block">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {icon && <span className="absolute left-3 text-slate-400">{icon}</span>}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full border rounded-btn px-3 py-2 text-body outline-none transition-colors',
              'border-border focus:border-primary focus:ring-2 focus:ring-primary-bg',
              icon && 'pl-9',
              suffix && 'pr-9',
              error && 'border-danger-border focus:border-danger-border focus:ring-danger-bg',
              className
            )}
            aria-invalid={error ? 'true' : props['aria-invalid']}
            aria-describedby={describedBy}
            {...props}
          />
          {suffix && <span className="absolute right-3 text-slate-400">{suffix}</span>}
        </div>
        {error && (
          <p id={errorId} className="mt-1 text-caption text-danger-text" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
