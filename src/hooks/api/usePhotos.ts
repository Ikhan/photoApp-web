import { useState, useEffect, useCallback } from 'react';
import { api } from '../../api/client';
import type {
  Photo,
  PhotosResponse,
  PhotosQueryParams,
} from '../../api/types';

// ============================================
// usePhotos - List all photos with pagination/sorting
// ============================================
interface UsePhotosOptions extends PhotosQueryParams {
  autoFetch?: boolean;
}

interface UsePhotosResult {
  data: PhotosResponse | null;
  loading: boolean;
  error: Error | null;
  refetch: (params?: PhotosQueryParams) => Promise<void>;
}

export function usePhotos(options: UsePhotosOptions = {}): UsePhotosResult {
  const {
    page = 1,
    pageSize = 50,
    sortBy = 'date',
    order = 'desc',
    autoFetch = true,
  } = options;

  const [data, setData] = useState<PhotosResponse | null>(null);
  const [loading, setLoading] = useState(autoFetch);
  const [error, setError] = useState<Error | null>(null);

  const fetchPhotos = useCallback(async (params?: PhotosQueryParams) => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = {
        page: params?.page ?? page,
        pageSize: params?.pageSize ?? pageSize,
        sortBy: params?.sortBy ?? sortBy,
        order: params?.order ?? order,
      };
      const response = await api.get<PhotosResponse>('/v1/photos', queryParams);
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortBy, order]);

  useEffect(() => {
    if (autoFetch) {
      fetchPhotos();
    }
  }, [fetchPhotos, autoFetch]);

  return { data, loading, error, refetch: fetchPhotos };
}

// ============================================
// usePhoto - Get a single photo by ID
// ============================================
interface UsePhotoResult {
  data: Photo | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function usePhoto(photoId: number | null): UsePhotoResult {
  const [data, setData] = useState<Photo | null>(null);
  const [loading, setLoading] = useState(!!photoId);
  const [error, setError] = useState<Error | null>(null);

  const fetchPhoto = useCallback(async () => {
    if (!photoId) return;

    setLoading(true);
    setError(null);
    try {
      const response = await api.get<Photo>(`/v1/photos/${photoId}`);
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, [photoId]);

  useEffect(() => {
    if (photoId) {
      fetchPhoto();
    } else {
      setData(null);
    }
  }, [photoId, fetchPhoto]);

  return { data, loading, error, refetch: fetchPhoto };
}

// ============================================
// useInfinitePhotos - Infinite scroll for photos
// ============================================
interface UseInfinitePhotosOptions {
  pageSize?: number;
  sortBy?: 'date' | 'name' | 'size';
  order?: 'asc' | 'desc';
}

interface UseInfinitePhotosResult {
  photos: Photo[];
  loading: boolean;
  loadingMore: boolean;
  error: Error | null;
  hasMore: boolean;
  total: number;
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
}

export function useInfinitePhotos(options: UseInfinitePhotosOptions = {}): UseInfinitePhotosResult {
  const { pageSize = 50, sortBy = 'date', order = 'desc' } = options;

  const [photos, setPhotos] = useState<Photo[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const hasMore = photos.length < total;

  const fetchPhotos = useCallback(async (pageNum: number, append: boolean) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const response = await api.get<PhotosResponse>('/v1/photos', {
        page: pageNum,
        pageSize,
        sortBy,
        order,
      });

      if (append) {
        setPhotos(prev => [...prev, ...response.photos]);
      } else {
        setPhotos(response.photos);
      }
      setTotal(response.total);
      setPage(pageNum);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [pageSize, sortBy, order]);

  useEffect(() => {
    fetchPhotos(1, false);
  }, [fetchPhotos]);

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    await fetchPhotos(page + 1, true);
  }, [fetchPhotos, page, loadingMore, hasMore]);

  const refresh = useCallback(async () => {
    setPhotos([]);
    setPage(1);
    await fetchPhotos(1, false);
  }, [fetchPhotos]);

  return {
    photos,
    loading,
    loadingMore,
    error,
    hasMore,
    total,
    loadMore,
    refresh,
  };
}
