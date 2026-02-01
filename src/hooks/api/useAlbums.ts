import { useState, useEffect, useCallback } from 'react';
import { api } from '../../api/client';
import type {
  Album,
  AlbumsResponse,
  AlbumPhotosResponse,
  PaginationParams,
} from '../../api/types';

// ============================================
// useAlbums - List all albums with pagination
// ============================================
interface UseAlbumsOptions extends PaginationParams {
  autoFetch?: boolean;
}

interface UseAlbumsResult {
  data: AlbumsResponse | null;
  loading: boolean;
  error: Error | null;
  refetch: (params?: PaginationParams) => Promise<void>;
}

export function useAlbums(options: UseAlbumsOptions = {}): UseAlbumsResult {
  const { page = 1, pageSize = 20, autoFetch = true } = options;
  const [data, setData] = useState<AlbumsResponse | null>(null);
  const [loading, setLoading] = useState(autoFetch);
  const [error, setError] = useState<Error | null>(null);

  const fetchAlbums = useCallback(async (params?: PaginationParams) => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = {
        page: params?.page ?? page,
        pageSize: params?.pageSize ?? pageSize,
      };
      const response = await api.get<AlbumsResponse>('/v1/albums', queryParams);
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    if (autoFetch) {
      fetchAlbums();
    }
  }, [fetchAlbums, autoFetch]);

  return { data, loading, error, refetch: fetchAlbums };
}

// ============================================
// useAlbum - Get a single album by ID
// ============================================
interface UseAlbumResult {
  data: Album | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useAlbum(albumId: number | null): UseAlbumResult {
  const [data, setData] = useState<Album | null>(null);
  const [loading, setLoading] = useState(!!albumId);
  const [error, setError] = useState<Error | null>(null);

  const fetchAlbum = useCallback(async () => {
    if (!albumId) return;

    setLoading(true);
    setError(null);
    try {
      const response = await api.get<Album>(`/v1/albums/${albumId}`);
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, [albumId]);

  useEffect(() => {
    if (albumId) {
      fetchAlbum();
    } else {
      setData(null);
    }
  }, [albumId, fetchAlbum]);

  return { data, loading, error, refetch: fetchAlbum };
}

// ============================================
// useAlbumPhotos - Get photos in an album
// ============================================
interface UseAlbumPhotosOptions extends PaginationParams {
  autoFetch?: boolean;
}

interface UseAlbumPhotosResult {
  data: AlbumPhotosResponse | null;
  loading: boolean;
  error: Error | null;
  refetch: (params?: PaginationParams) => Promise<void>;
}

export function useAlbumPhotos(
  albumId: number | null,
  options: UseAlbumPhotosOptions = {}
): UseAlbumPhotosResult {
  const { page = 1, pageSize = 50, autoFetch = true } = options;
  const [data, setData] = useState<AlbumPhotosResponse | null>(null);
  const [loading, setLoading] = useState(!!albumId && autoFetch);
  const [error, setError] = useState<Error | null>(null);

  const fetchAlbumPhotos = useCallback(async (params?: PaginationParams) => {
    if (!albumId) return;

    setLoading(true);
    setError(null);
    try {
      const queryParams = {
        page: params?.page ?? page,
        pageSize: params?.pageSize ?? pageSize,
      };
      const response = await api.get<AlbumPhotosResponse>(
        `/v1/albums/${albumId}/photos`,
        queryParams
      );
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, [albumId, page, pageSize]);

  useEffect(() => {
    if (albumId && autoFetch) {
      fetchAlbumPhotos();
    } else if (!albumId) {
      setData(null);
    }
  }, [albumId, autoFetch, fetchAlbumPhotos]);

  return { data, loading, error, refetch: fetchAlbumPhotos };
}
