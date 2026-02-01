// API Response Types for PhotoApp

// Health Check
export interface HealthCheckResponse {
  status: string;
  env: string;
  version: string;
}

// Folders
export interface Folder {
  id: number;
  path: string;
  alias: string;
  isActive: boolean;
  lastScannedAt: string;
  createdAt: string;
}

export interface FoldersResponse {
  folders: Folder[];
  total: number;
}

export interface BrowseItem {
  name: string;
  isDir: boolean;
}

export interface BrowseResponse {
  path: string;
  folders: BrowseItem[];
  total: number;
}

export interface CreateFolderResponse {
  message: string;
  name: string;
}

export interface ScanRequest {
  path: string;
  alias?: string;
}

export interface ScanResponse {
  message: string;
  path: string;
  folderPathId: number;
  isNewFolder: boolean;
  photosFound: number;
  photosAdded: number;
  albumsAdded: number;
}

// Albums
export interface Album {
  id: number;
  path: string;
  name: string;
  photoCount: number;
  createdAt: string;
}

export interface AlbumsResponse {
  albums: Album[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AlbumPhotosResponse {
  photos: Photo[];
  total: number;
  page: number;
  pageSize: number;
  albumId: number;
}

// Photos
export interface Photo {
  id: number;
  albumId: number;
  path: string;
  filename: string;
  extension: string;
  sizeBytes: number;
  sizeFormatted?: string;
  fileModifiedAt: string;
  dateFormatted?: string;
  isFavorite: boolean;
  isHidden: boolean;
  createdAt: string;
}

export interface PhotosResponse {
  photos: Photo[];
  total: number;
  page: number;
  pageSize: number;
  sortBy: string;
  order: string;
}

export type PhotoSortBy = 'date' | 'name' | 'size';
export type SortOrder = 'asc' | 'desc';

export interface PhotosQueryParams {
  page?: number;
  pageSize?: number;
  sortBy?: PhotoSortBy;
  order?: SortOrder;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

// Favorites
export interface FavoritesResponse {
  photos: Photo[];
  total: number;
  page: number;
  pageSize: number;
}

export interface FavoriteActionResponse {
  message: string;
  photoId: number;
}

// Error Response
export interface ApiError {
  error: string;
}
