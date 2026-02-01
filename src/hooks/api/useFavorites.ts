import { useState, useEffect, useCallback } from 'react';
import { api } from '../../api/client';
import type {
  FavoritesResponse,
  FavoriteActionResponse,
  PaginationParams,
} from '../../api/types';

// ============================================
// useFavorites - List all favorite photos
// ============================================
interface UseFavoritesOptions extends PaginationParams {
  autoFetch?: boolean;
}

interface UseFavoritesResult {
  data: FavoritesResponse | null;
  loading: boolean;
  error: Error | null;
  refetch: (params?: PaginationParams) => Promise<void>;
}

export function useFavorites(options: UseFavoritesOptions = {}): UseFavoritesResult {
  const { page = 1, pageSize = 50, autoFetch = true } = options;
  const [data, setData] = useState<FavoritesResponse | null>(null);
  const [loading, setLoading] = useState(autoFetch);
  const [error, setError] = useState<Error | null>(null);

  const fetchFavorites = useCallback(async (params?: PaginationParams) => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = {
        page: params?.page ?? page,
        pageSize: params?.pageSize ?? pageSize,
      };
      const response = await api.get<FavoritesResponse>('/v1/favorites', queryParams);
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    if (autoFetch) {
      fetchFavorites();
    }
  }, [fetchFavorites, autoFetch]);

  return { data, loading, error, refetch: fetchFavorites };
}

// ============================================
// useFavoriteActions - Add/Remove favorite
// ============================================
interface UseFavoriteActionsResult {
  loading: boolean;
  error: Error | null;
  addFavorite: (photoId: number) => Promise<FavoriteActionResponse | null>;
  removeFavorite: (photoId: number) => Promise<FavoriteActionResponse | null>;
}

export function useFavoriteActions(): UseFavoriteActionsResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const addFavorite = useCallback(async (photoId: number): Promise<FavoriteActionResponse | null> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post<FavoriteActionResponse>(`/v1/photos/${photoId}/favorite`);
      return response;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const removeFavorite = useCallback(async (photoId: number): Promise<FavoriteActionResponse | null> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.delete<FavoriteActionResponse>(`/v1/photos/${photoId}/favorite`);
      return response;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, addFavorite, removeFavorite };
}

// ============================================
// useToggleFavorite - Toggle favorite with optimistic update
// ============================================
interface UseToggleFavoriteOptions {
  onSuccess?: (isFavorite: boolean, photoId: number) => void;
  onError?: (error: Error) => void;
}

interface UseToggleFavoriteResult {
  loading: boolean;
  error: Error | null;
  toggle: (photoId: number, currentState: boolean) => Promise<boolean>;
}

export function useToggleFavorite(options: UseToggleFavoriteOptions = {}): UseToggleFavoriteResult {
  const { onSuccess, onError } = options;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const toggle = useCallback(async (photoId: number, currentState: boolean): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      if (currentState) {
        await api.delete<FavoriteActionResponse>(`/v1/photos/${photoId}/favorite`);
      } else {
        await api.post<FavoriteActionResponse>(`/v1/photos/${photoId}/favorite`);
      }

      const newState = !currentState;
      onSuccess?.(newState, photoId);
      return newState;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      onError?.(error);
      return currentState; // Return original state on failure
    } finally {
      setLoading(false);
    }
  }, [onSuccess, onError]);

  return { loading, error, toggle };
}
