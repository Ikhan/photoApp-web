import { useState, useEffect, useCallback } from 'react';
import { api } from '../../api/client';
import type { HealthCheckResponse } from '../../api/types';

interface UseHealthCheckResult {
  data: HealthCheckResponse | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useHealthCheck(): UseHealthCheckResult {
  const [data, setData] = useState<HealthCheckResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchHealthCheck = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<HealthCheckResponse>('/v1/healthcheck');
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHealthCheck();
  }, [fetchHealthCheck]);

  return { data, loading, error, refetch: fetchHealthCheck };
}
