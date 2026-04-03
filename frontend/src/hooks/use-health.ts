import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/src/lib/api-client';

export interface HealthStatus {
  status: 'healthy' | 'degraded';
  version: string;
  database: string;
  redis: string;
  ai_model: string;
}

export function useHealth() {
  return useQuery<HealthStatus>({
    queryKey: ['health'],
    queryFn: async () => {
      const { data } = await apiClient.get('/health');
      return data;
    },
    refetchInterval: 10000,
  });
}
