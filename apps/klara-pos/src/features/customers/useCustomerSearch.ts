import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { customersApi } from '@klara/api-client';
import { queryKeys } from '../../lib/queryKeys';

export function useCustomerSearch(query: string, debounceMs = 300) {
  const [debounced, setDebounced] = useState(query);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query), debounceMs);
    return () => clearTimeout(timer);
  }, [query, debounceMs]);

  return useQuery({
    queryKey: queryKeys.customers.search(debounced),
    queryFn: () => customersApi.search(debounced),
    enabled: debounced.trim().length >= 2,
  });
}
