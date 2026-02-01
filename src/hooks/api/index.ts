// API Hooks barrel export

// Health Check
export { useHealthCheck } from './useHealthCheck';

// Folders
export {
  useFolders,
  useBrowseFolders,
  useCreateFolder,
  useScanFolder,
} from './useFolders';

// Albums
export {
  useAlbums,
  useAlbum,
  useAlbumPhotos,
} from './useAlbums';

// Photos
export {
  usePhotos,
  usePhoto,
  useInfinitePhotos,
} from './usePhotos';

// Favorites
export {
  useFavorites,
  useFavoriteActions,
  useToggleFavorite,
} from './useFavorites';
