import { klaraToast } from '@klara/ui';
import { asApiClientError } from '@klara/api-client';
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

export function handleFormMutationError<T extends FieldValues>(
  error: unknown,
  setError?: UseFormSetError<T>
) {
  const apiError = asApiClientError(error);

  if (apiError?.fieldErrors && setError) {
    for (const [field, messages] of Object.entries(apiError.fieldErrors)) {
      const message = messages[0];
      if (!message) continue;
      setError(field as Path<T>, { type: 'server', message });
    }
  }

  klaraToast.error(apiError?.message ?? 'No se pudo completar la operación');
}
