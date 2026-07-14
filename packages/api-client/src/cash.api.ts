import { http } from './http';
import type { CashSession, CloseSessionDto, OpenSessionDto } from './types/cash.types';

export const cashApi = {
  getActive: (terminalId: string) => http.get<CashSession | null>(`/api/v1/cash/session/${terminalId}`),

  open: (dto: OpenSessionDto) => http.post<CashSession>('/api/v1/cash/session/open', dto),

  close: (sessionId: string, dto: CloseSessionDto) =>
    http.post<CashSession>(`/api/v1/cash/session/${sessionId}/close`, dto),
};
