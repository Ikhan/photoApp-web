import type { Photo as ApiPhoto } from './types';
import type { Photo as UiPhoto } from '../components/PhotoDetailPanel';
import { getPhotoThumbUrl, getPhotoPreviewUrl, getPhotoFullUrl } from './client';

export function mapApiPhotoToUiPhoto(apiPhoto: ApiPhoto): UiPhoto {
  const date = new Date(apiPhoto.fileModifiedAt);

  return {
    id: apiPhoto.id,
    name: apiPhoto.filename,
    alt: apiPhoto.filename,
    url: getPhotoThumbUrl(apiPhoto.id), // Thumbnail for grid
    previewUrl: getPhotoPreviewUrl(apiPhoto.id), // Preview for lightbox
    fullUrl: getPhotoFullUrl(apiPhoto.id), // Full resolution
    date: apiPhoto.dateFormatted || date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }),
    time: date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }),
    size: apiPhoto.sizeFormatted || formatBytes(apiPhoto.sizeBytes),
    dimensions: '', // API doesn't provide dimensions yet
    path: apiPhoto.path,
    camera: '', // API doesn't provide camera info yet
    location: '', // API doesn't provide location yet
    type: getFileType(apiPhoto.extension),
    isFavorite: apiPhoto.isFavorite,
    isRaw: isRawFormat(apiPhoto.extension),
    isVideo: isVideoFormat(apiPhoto.extension),
    duration: undefined,
  };
}

export function mapApiPhotosToUiPhotos(apiPhotos: ApiPhoto[]): UiPhoto[] {
  return apiPhotos.map(mapApiPhotoToUiPhoto);
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function getFileType(extension: string): string {
  const ext = extension.toLowerCase().replace('.', '');
  const types: Record<string, string> = {
    jpg: 'JPEG Image',
    jpeg: 'JPEG Image',
    png: 'PNG Image',
    gif: 'GIF Image',
    webp: 'WebP Image',
    heic: 'HEIC Image',
    heif: 'HEIF Image',
    raw: 'RAW Image',
    cr2: 'Canon RAW',
    nef: 'Nikon RAW',
    arw: 'Sony RAW',
    dng: 'DNG RAW',
    mp4: 'MP4 Video',
    mov: 'MOV Video',
    avi: 'AVI Video',
  };
  return types[ext] || `${ext.toUpperCase()} File`;
}

function isRawFormat(extension: string): boolean {
  const rawFormats = ['.raw', '.cr2', '.nef', '.arw', '.dng', '.orf', '.rw2'];
  return rawFormats.includes(extension.toLowerCase());
}

function isVideoFormat(extension: string): boolean {
  const videoFormats = ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.m4v'];
  return videoFormats.includes(extension.toLowerCase());
}

export interface PhotoGroup {
  title: string;
  dateRange: string;
  photos: UiPhoto[];
}

export function groupPhotosByDate(photos: UiPhoto[]): PhotoGroup[] {
  const groups = new Map<string, UiPhoto[]>();

  photos.forEach(photo => {
    const dateKey = photo.date;
    if (!groups.has(dateKey)) {
      groups.set(dateKey, []);
    }
    groups.get(dateKey)!.push(photo);
  });

  return Array.from(groups.entries()).map(([date, photos]) => ({
    title: date,
    dateRange: photos.length === 1 ? '1 photo' : `${photos.length} photos`,
    photos,
  }));
}
