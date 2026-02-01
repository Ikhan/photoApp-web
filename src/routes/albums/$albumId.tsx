import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo, useCallback } from "react";
import PhotoLightbox from "../../components/PhotoLightbox";
import { type Photo } from "../../components/PhotoDetailPanel";
import { useAlbum, useAlbumPhotos, useFavoriteActions } from "../../hooks";
import { mapApiPhotosToUiPhotos } from "../../api";

export const Route = createFileRoute("/albums/$albumId")({
  component: AlbumDetailPage,
});

function AlbumDetailPage() {
  const { albumId } = Route.useParams();
  const albumIdNum = Number(albumId);

  const { data: album, loading: albumLoading, error: albumError } = useAlbum(albumIdNum);
  const { data: photosData, loading: photosLoading, error: photosError } = useAlbumPhotos(albumIdNum, { pageSize: 100 });
  const { addFavorite, removeFavorite } = useFavoriteActions();

  const [lightboxPhoto, setLightboxPhoto] = useState<Photo | null>(null);
  const [localFavorites, setLocalFavorites] = useState<Record<number, boolean>>({});

  const handleToggleFavorite = useCallback(async (photo: Photo) => {
    const currentState = localFavorites[photo.id] ?? photo.isFavorite ?? false;
    const newState = !currentState;

    // Optimistic update
    setLocalFavorites(prev => ({ ...prev, [photo.id]: newState }));

    try {
      if (newState) {
        await addFavorite(photo.id);
      } else {
        await removeFavorite(photo.id);
      }
    } catch {
      // Revert on error
      setLocalFavorites(prev => ({ ...prev, [photo.id]: currentState }));
    }
  }, [localFavorites, addFavorite, removeFavorite]);

  const photos = useMemo(() => {
    if (!photosData?.photos) return [];
    const uiPhotos = mapApiPhotosToUiPhotos(photosData.photos);
    return uiPhotos.map(photo => ({
      ...photo,
      isFavorite: localFavorites[photo.id] ?? photo.isFavorite,
    }));
  }, [photosData?.photos, localFavorites]);

  const loading = albumLoading || photosLoading;
  const error = albumError || photosError;

  if (loading) {
    return (
      <main className="flex-1 overflow-y-auto bg-background-light dark:bg-background-dark p-4 md:p-6 lg:p-8 pb-20 lg:pb-8 scroll-smooth">
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
            <p className="text-[#616f89] dark:text-gray-400">Loading album...</p>
          </div>
        </div>
      </main>
    );
  }

  if (error || !album) {
    return (
      <main className="flex-1 overflow-y-auto bg-background-light dark:bg-background-dark p-4 md:p-6 lg:p-8 pb-20 lg:pb-8 scroll-smooth">
        <div className="w-full flex flex-col gap-8">
          <div className="flex items-center gap-4">
            <Link
              to="/albums"
              className="flex items-center justify-center size-10 rounded-full bg-white dark:bg-gray-800 border border-[#e2e8f0] dark:border-gray-700 text-[#111318] dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm"
            >
              <span className="material-symbols-outlined text-[24px]">arrow_back</span>
            </Link>
            <h1 className="text-[#111318] dark:text-white text-2xl font-bold">
              {error ? "Error loading album" : "Album not found"}
            </h1>
          </div>
          {error && (
            <p className="text-sm text-[#9aa2b1]">{error.message}</p>
          )}
        </div>
      </main>
    );
  }

  const handlePhotoClick = (photo: Photo) => {
    setLightboxPhoto(photo);
  };

  const handleCloseLightbox = () => {
    setLightboxPhoto(null);
  };

  return (
    <>
      <main className="flex-1 overflow-y-auto bg-background-light dark:bg-background-dark p-4 md:p-6 lg:p-8 pb-20 lg:pb-8 scroll-smooth">
        <div className="w-full flex flex-col gap-6">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm font-medium">
            <Link
              to="/albums"
              className="text-[#616f89] dark:text-gray-400 hover:text-primary flex items-center gap-1 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">folder</span>
              Albums
            </Link>
            <span className="material-symbols-outlined text-[#616f89] text-[18px]">chevron_right</span>
            <span className="text-primary font-bold">{album.name}</span>
          </nav>

          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-4 border-b border-[#e2e8f0] dark:border-gray-800">
            <div className="flex items-start gap-4">
              <Link
                to="/albums"
                className="mt-1 flex size-10 items-center justify-center rounded-full bg-white dark:bg-gray-800 border border-[#e2e8f0] dark:border-gray-700 text-[#111318] dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm"
              >
                <span className="material-symbols-outlined text-[24px]">arrow_back</span>
              </Link>
              <div className="flex flex-col gap-1">
                <h1 className="text-[#111318] dark:text-white text-3xl md:text-4xl font-black leading-tight tracking-[-0.033em]">
                  {album.name}
                </h1>
                <div className="flex items-center gap-4">
                  <p className="text-[#616f89] dark:text-gray-400 text-base font-normal">
                    {album.photoCount} photos
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button className="flex items-center justify-center gap-2 rounded-xl h-11 px-5 bg-white dark:bg-gray-800 border border-[#e2e8f0] dark:border-gray-700 text-[#111318] dark:text-white text-sm font-semibold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-all">
                <span className="material-symbols-outlined text-[20px]">play_circle</span>
                <span>Play Slideshow</span>
              </button>
              <button className="flex items-center justify-center gap-2 rounded-xl h-11 px-5 bg-white dark:bg-gray-800 border border-[#e2e8f0] dark:border-gray-700 text-[#111318] dark:text-white text-sm font-semibold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-all">
                <span className="material-symbols-outlined text-[20px]">share</span>
                <span>Share Album</span>
              </button>
              <button className="flex items-center justify-center gap-2 rounded-xl h-11 px-5 bg-primary hover:bg-blue-600 text-white text-sm font-semibold shadow-lg shadow-blue-500/20 transition-all hover:scale-[1.02] active:scale-95">
                <span className="material-symbols-outlined text-[20px]">add_photo_alternate</span>
                <span>Add Photos</span>
              </button>
            </div>
          </div>

          {/* Photo Grid */}
          {photos.length === 0 ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-4 text-center">
                <span className="material-symbols-outlined text-[48px] text-[#9aa2b1]">photo_library</span>
                <p className="text-[#616f89] dark:text-gray-400">No photos in this album</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  onClick={() => handlePhotoClick(photo)}
                  className="group relative aspect-square rounded-xl overflow-hidden cursor-pointer bg-gray-200 dark:bg-gray-800"
                >
                  <img
                    alt={photo.alt}
                    src={photo.url}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3">
                    <div className="flex justify-end">
                      <button
                        className={`transition-colors ${
                          photo.isFavorite
                            ? "text-red-500"
                            : "text-white hover:text-red-400"
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleFavorite(photo);
                        }}
                      >
                        <span
                          className="material-symbols-outlined"
                          style={photo.isFavorite ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        >
                          favorite
                        </span>
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-white">
                      <span className="text-xs font-medium">{photo.name}</span>
                      <button
                        className="hover:text-primary transition-colors"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="material-symbols-outlined text-[18px]">info</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Show more indicator if there are more photos */}
          {photosData && photosData.total > photos.length && (
            <div className="flex justify-center py-4">
              <button className="flex items-center gap-2 text-primary hover:text-blue-600 font-semibold transition-colors">
                <span>Load more photos</span>
                <span className="text-[#616f89] dark:text-gray-400">
                  ({photosData.total - photos.length} remaining)
                </span>
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Photo Lightbox */}
      <PhotoLightbox
        photo={lightboxPhoto}
        allPhotos={photos}
        onClose={handleCloseLightbox}
        onPhotoChange={handlePhotoClick}
        onToggleFavorite={handleToggleFavorite}
      />
    </>
  );
}
