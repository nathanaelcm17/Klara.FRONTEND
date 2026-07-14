/// <reference types="vite/client" />
import axios, { type AxiosRequestConfig } from 'axios';
import { getAccessToken, refreshSession, logoutSession } from './authSession';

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
    const message = error.response?.data?.errorMessage ?? 'Error de conexión';
    throw new Error(message);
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
