import type { ApiError } from './types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export class ApiClientError extends Error {
  status: number;
  statusText: string;
  data?: ApiError;

  constructor(status: number, statusText: string, data?: ApiError) {
    super(data?.error || statusText);
    this.name = 'ApiClientError';
    this.status = status;
    this.statusText = statusText;
    this.data = data;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body?: unknown;
  params?: Record<string, string | number | undefined>;
  signal?: AbortSignal;
};

function buildUrl(path: string, params?: Record<string, string | number | undefined>): string {
  const url = new URL(`${API_BASE_URL}${path}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
}

export async function apiClient<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, params, signal } = options;

  const url = buildUrl(path, params);

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  const config: RequestInit = {
    method,
    headers,
    signal,
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(url, config);

  if (!response.ok) {
    let errorData: ApiError | undefined;
    try {
      errorData = await response.json();
    } catch {
      // Response body might not be JSON
    }
    throw new ApiClientError(response.status, response.statusText, errorData);
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

// Convenience methods
export const api = {
  get: <T>(path: string, params?: Record<string, string | number | undefined>, signal?: AbortSignal) =>
    apiClient<T>(path, { method: 'GET', params, signal }),

  post: <T>(path: string, body?: unknown, signal?: AbortSignal) =>
    apiClient<T>(path, { method: 'POST', body, signal }),

  put: <T>(path: string, body?: unknown, signal?: AbortSignal) =>
    apiClient<T>(path, { method: 'PUT', body, signal }),

  delete: <T>(path: string, signal?: AbortSignal) =>
    apiClient<T>(path, { method: 'DELETE', signal }),
};

// Helper to get image URLs
export function getPhotoThumbUrl(photoId: number): string {
  return `${API_BASE_URL}/v1/photos/${photoId}/image/thumb`;
}

export function getPhotoPreviewUrl(photoId: number): string {
  return `${API_BASE_URL}/v1/photos/${photoId}/image/preview`;
}

export function getPhotoFullUrl(photoId: number): string {
  return `${API_BASE_URL}/v1/photos/${photoId}/image/full`;
}

export function getPhotoDownloadUrl(photoId: number): string {
  return `${API_BASE_URL}/v1/photos/${photoId}/download`;
}

// Helper to trigger file download
export function downloadPhoto(photoId: number, filename: string): void {
  const link = document.createElement('a');
  link.href = getPhotoDownloadUrl(photoId);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
