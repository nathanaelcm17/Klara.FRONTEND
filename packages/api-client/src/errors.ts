export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'CONFLICT'
  | 'BUSINESS_RULE'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';

export type ApiFieldErrors = Record<string, string[]>;

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly code: ApiErrorCode,
    public readonly status?: number,
    public readonly fieldErrors?: ApiFieldErrors
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

export function mapApiErrorMessage(code: ApiErrorCode, fallback: string): string {
  switch (code) {
    case 'VALIDATION_ERROR':
      return 'Revisa los campos marcados e intenta nuevamente.';
    case 'UNAUTHORIZED':
      return 'Tu sesión expiró. Inicia sesión otra vez.';
    case 'FORBIDDEN':
      return 'No tienes permisos para realizar esta acción.';
    case 'CONFLICT':
      return 'La operación no pudo completarse por un conflicto de estado.';
    case 'BUSINESS_RULE':
      return fallback;
    case 'NETWORK_ERROR':
      return 'No se pudo conectar con el servidor. Verifica tu conexión e intenta de nuevo.';
    default:
      return fallback;
  }
}

export function asApiClientError(error: unknown): ApiClientError | null {
  return error instanceof ApiClientError ? error : null;
}
