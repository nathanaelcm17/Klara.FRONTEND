import type { FieldConfig } from '@klara/api-client';
import { useFormContext } from 'react-hook-form';
import { cn } from '@klara/ui';

interface DynamicFieldProps {
  field: FieldConfig;
  path: string; // 'extensions.starch_preference'
}

export function DynamicField({ field, path }: DynamicFieldProps) {
  const { register, setValue, watch } = useFormContext();

  switch (field.fieldType) {
    case 'text':
    case 'number':
      return (
        <div>
          <label className="text-label text-slate-700">{field.label}</label>
          <input
            {...register(path)}
            type={field.fieldType}
            placeholder={field.placeholder}
            className="mt-1 w-full border border-border rounded-btn px-3 py-2 text-body focus:border-primary focus:ring-2 focus:ring-primary-bg outline-none"
          />
        </div>
      );
    case 'enum':
      return (
        <div>
          <label className="text-label text-slate-700">{field.label}</label>
          <select {...register(path)} className="mt-1 w-full border border-border rounded-btn px-3 py-2 text-body">
            <option value="">Seleccionar...</option>
            {field.options?.map(opt => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      );
    case 'boolean':
      return (
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" {...register(path)} className="rounded" />
          <span className="text-label text-slate-700">{field.label}</span>
        </label>
      );
    case 'date':
      return (
        <div>
          <label className="text-label text-slate-700">{field.label}</label>
          <input
            {...register(path)}
            type="date"
            className="mt-1 w-full border border-border rounded-btn px-3 py-2 text-body"
          />
        </div>
      );
    case 'textarea':
      return (
        <div>
          <label className="text-label text-slate-700">{field.label}</label>
          <textarea
            {...register(path)}
            placeholder={field.placeholder}
            rows={3}
            className="mt-1 w-full border border-border rounded-btn px-3 py-2 text-body resize-none"
          />
        </div>
      );
    case 'multi_select': {
      const current = (watch(path) as string[]) ?? [];
      return (
        <div>
          <label className="text-label text-slate-700 mb-1 block">{field.label}</label>
          <div className="flex flex-wrap gap-1.5">
            {field.options?.map(opt => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  const next = current.includes(opt) ? current.filter(v => v !== opt) : [...current, opt];
                  setValue(path, next);
                }}
                className={cn(
                  'px-2.5 py-1 rounded-pill text-caption border transition-colors',
                  current.includes(opt)
                    ? 'bg-primary-bg border-primary-light text-primary-text font-semibold'
                    : 'bg-white border-border text-slate-700'
                )}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      );
    }
    default:
      return null;
  }
}
