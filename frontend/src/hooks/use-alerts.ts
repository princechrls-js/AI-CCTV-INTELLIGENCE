import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/src/lib/api-client';
import { Alert } from '@/src/types/alert';

export function useAlerts() {
  return useQuery<Alert[]>({
    queryKey: ['alerts'],
    queryFn: async () => {
      const { data } = await apiClient.get('/alerts');
      return data;
    },
  });
}

export function useAlert(id: number) {
  return useQuery<Alert>({
    queryKey: ['alerts', id],
    queryFn: async () => {
      const { data } = await apiClient.get(`/alerts/${id}`);
      return data;
    },
    enabled: !!id,
  });
}
