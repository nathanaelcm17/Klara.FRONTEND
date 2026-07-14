import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { cashApi } from '@klara/api-client';
import type { CloseSessionDto, OpenSessionDto } from '@klara/api-client';
import { queryKeys } from '../../lib/queryKeys';

export function useCashSession(terminalId: string) {
  const queryClient = useQueryClient();

  const activeSession = useQuery({
    queryKey: queryKeys.cash.active(terminalId),
    queryFn: () => cashApi.getActive(terminalId),
  });

  const open = useMutation({
    mutationFn: (dto: OpenSessionDto) => cashApi.open(dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.cash.active(terminalId) }),
  });

  const close = useMutation({
    mutationFn: ({ sessionId, dto }: { sessionId: string; dto: CloseSessionDto }) => cashApi.close(sessionId, dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.cash.active(terminalId) }),
  });

  return { activeSession, open, close };
}
