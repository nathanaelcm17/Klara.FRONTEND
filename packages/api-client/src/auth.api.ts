import { http } from './http';
import type { AuthResponse, LoginDto } from './types/auth.types';

export const authApi = {
  login: (dto: LoginDto) => http.post<AuthResponse>('/api/v1/auth/login', dto),

  refresh: (refreshToken: string) => http.post<AuthResponse>('/api/v1/auth/refresh', { refreshToken }),

  logout: () => http.post<void>('/api/v1/auth/logout'),
};
