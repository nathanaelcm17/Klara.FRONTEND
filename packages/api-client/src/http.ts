/// <reference types="vite/client" />
import axios, { type AxiosRequestConfig } from 'axios';
import { getAccessToken, refreshSession, logoutSession } from './authSession';
import { ApiClientError, mapApiErrorMessage, type ApiErrorCode, type ApiFieldErrors } from './errors';

const rawHttp = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
});

// Request: agrega el Bearer token
rawHttp.interceptors.request.use(config => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response: desenvuelve el envelope { success, data } y maneja refresh automático en 401
rawHttp.interceptors.response.use(
  response => response.data.data,
  async error => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        await refreshSession();
        return rawHttp(original);
      } catch {
        logoutSession();
      }
    }

    const status = error.response?.status as number | undefined;
    const payload = error.response?.data as
      | {
          errorCode?: string;
          errorMessage?: string;
          errors?: ApiFieldErrors;
        }
      | undefined;

    const fallback = payload?.errorMessage ?? 'Error de conexión';

    let code: ApiErrorCode;
    if (payload?.errorCode === 'VALIDATION_ERROR') code = 'VALIDATION_ERROR';
    else if (payload?.errorCode === 'UNAUTHORIZED') code = 'UNAUTHORIZED';
    else if (payload?.errorCode === 'FORBIDDEN') code = 'FORBIDDEN';
    else if (payload?.errorCode === 'CONFLICT') code = 'CONFLICT';
    else if (payload?.errorCode === 'BUSINESS_RULE') code = 'BUSINESS_RULE';
    else if (!status) code = 'NETWORK_ERROR';
    else code = 'UNKNOWN_ERROR';

    const message = mapApiErrorMessage(code, fallback);
    throw new ApiClientError(message, code, status, payload?.errors);
  }
);

// El interceptor de arriba desenvuelve la respuesta a `T` directamente, así que
// re-tipamos los métodos para que devuelvan `Promise<T>` en vez de `Promise<AxiosResponse<T>>`.
interface UnwrappedHttpClient {
  get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T>;
  post<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  patch<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  put<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  delete<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T>;
}

export const http = rawHttp as unknown as UnwrappedHttpClient;
