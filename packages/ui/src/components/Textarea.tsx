import { forwardRef, useId } from 'react';
import { cn } from '../utils/cn';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className, id, rows = 3, ...props }, ref) => {
    const generatedId = useId();
    const textareaId = id ?? props.name ?? `textarea-${generatedId}`;
    const errorId = `${textareaId}-error`;
    const describedBy = [props['aria-describedby'], error ? errorId : null].filter(Boolean).join(' ') || undefined;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={textareaId} className="text-label text-slate-700 mb-1 block">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          className={cn(
            'w-full border rounded-btn px-3 py-2 text-body outline-none transition-colors resize-none',
            'border-border focus:border-primary focus:ring-2 focus:ring-primary-bg',
            error && 'border-danger-border focus:border-danger-border focus:ring-danger-bg',
            className
          )}
          aria-invalid={error ? 'true' : props['aria-invalid']}
          aria-describedby={describedBy}
          {...props}
        />
        {error && (
          <p id={errorId} className="mt-1 text-caption text-danger-text" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
