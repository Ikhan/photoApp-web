import { useState, useEffect, useCallback } from 'react';
import { api } from '../../api/client';
import type {
  FoldersResponse,
  BrowseResponse,
  CreateFolderResponse,
  ScanRequest,
  ScanResponse,
} from '../../api/types';

// ============================================
// useFolders - List all saved/watched folders
// ============================================
interface UseFoldersResult {
  data: FoldersResponse | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useFolders(): UseFoldersResult {
  const [data, setData] = useState<FoldersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchFolders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<FoldersResponse>('/v1/folders');
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFolders();
  }, [fetchFolders]);

  return { data, loading, error, refetch: fetchFolders };
}

// ============================================
// useBrowseFolders - Browse files/folders at path
// ============================================
interface UseBrowseFoldersResult {
  data: BrowseResponse | null;
  loading: boolean;
  error: Error | null;
  browse: (path?: string) => Promise<void>;
}

export function useBrowseFolders(initialPath?: string): UseBrowseFoldersResult {
  const [data, setData] = useState<BrowseResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const browse = useCallback(async (path?: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = path ? { path } : undefined;
      const response = await api.get<BrowseResponse>('/v1/folders/browse', params);
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    browse(initialPath);
  }, [initialPath, browse]);

  return { data, loading, error, browse };
}

// ============================================
// useCreateFolder - Create a new folder
// ============================================
interface UseCreateFolderResult {
  data: CreateFolderResponse | null;
  loading: boolean;
  error: Error | null;
  createFolder: (name: string) => Promise<CreateFolderResponse | null>;
  reset: () => void;
}

export function useCreateFolder(): UseCreateFolderResult {
  const [data, setData] = useState<CreateFolderResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const createFolder = useCallback(async (name: string): Promise<CreateFolderResponse | null> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post<CreateFolderResponse>('/v1/folders', { name });
      setData(response);
      return response;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
  }, []);

  return { data, loading, error, createFolder, reset };
}

// ============================================
// useScanFolder - Scan a directory for photos
// ============================================
interface UseScanFolderResult {
  data: ScanResponse | null;
  loading: boolean;
  error: Error | null;
  scan: (request: ScanRequest) => Promise<ScanResponse | null>;
  reset: () => void;
}

export function useScanFolder(): UseScanFolderResult {
  const [data, setData] = useState<ScanResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const scan = useCallback(async (request: ScanRequest): Promise<ScanResponse | null> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post<ScanResponse>('/v1/folders/scan', request);
      setData(response);
      return response;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
  }, []);

  return { data, loading, error, scan, reset };
}
