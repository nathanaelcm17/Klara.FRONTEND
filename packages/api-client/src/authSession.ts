import type { UserProfile } from './types/auth.types';

// Puente desacoplado entre el api-client (sin conocer los stores de cada app)
// y el auth.store de la app que lo consume. La app llama a `configureAuthSession`
// una vez al arrancar para conectar el interceptor de axios con su store.

let accessToken: string | null = null;
let refreshToken: string | null = null;

type RefreshHandler = () => Promise<{ accessToken: string; refreshToken: string; user: UserProfile }>;
type LogoutHandler = () => void;

let onRefresh: RefreshHandler | null = null;
let onLogout: LogoutHandler | null = null;

export function configureAuthSession(handlers: { onRefresh: RefreshHandler; onLogout: LogoutHandler }) {
  onRefresh = handlers.onRefresh;
  onLogout = handlers.onLogout;
}

export function setTokens(tokens: { accessToken: string; refreshToken: string }) {
  accessToken = tokens.accessToken;
  refreshToken = tokens.refreshToken;
}

export function clearTokens() {
  accessToken = null;
  refreshToken = null;
}

export function getAccessToken() {
  return accessToken;
}

export function getRefreshToken() {
  return refreshToken;
}

export async function refreshSession() {
  if (!onRefresh) throw new Error('configureAuthSession no ha sido llamado');
  const result = await onRefresh();
  setTokens(result);
  return result;
}

export function logoutSession() {
  clearTokens();
  onLogout?.();
}
