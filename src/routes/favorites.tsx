import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useCallback } from "react";
import PhotoDetailPanel, { type Photo } from "../components/PhotoDetailPanel";
import PhotoLightbox from "../components/PhotoLightbox";
import { useFavorites, useFavoriteActions } from "../hooks";
import { mapApiPhotosToUiPhotos } from "../api";

export const Route = createFileRoute("/favorites")({
  component: FavoritesPage,
});

function FavoritesPage() {
  const [lightboxPhoto, setLightboxPhoto] = useState<Photo | null>(null);
  const [detailPhoto, setDetailPhoto] = useState<Photo | null>(null);
  const [removedIds, setRemovedIds] = useState<Set<number>>(new Set());

  const { data, loading, error } = useFavorites({ pageSize: 100 });
  const { removeFavorite } = useFavoriteActions();

  const photos = useMemo(() => {
    if (!data?.photos) return [];
    const uiPhotos = mapApiPhotosToUiPhotos(data.photos);
    // Filter out optimistically removed photos
    return uiPhotos.filter(photo => !removedIds.has(photo.id));
  }, [data?.photos, removedIds]);

  const handlePhotoClick = (photo: Photo) => {
    setLightboxPhoto(photo);
  };

  const handlePhotoInfo = (photo: Photo) => {
    if (detailPhoto?.id === photo.id) {
      setDetailPhoto(null);
    } else {
      setDetailPhoto(photo);
    }
  };

  const handleCloseLightbox = () => {
    setLightboxPhoto(null);
  };

  const handleCloseDetailPanel = () => {
    setDetailPhoto(null);
  };

  const handleRemoveFavorite = useCallback(async (photo: Photo, e?: React.MouseEvent) => {
    e?.stopPropagation();

    // Optimistic removal
    setRemovedIds(prev => new Set(prev).add(photo.id));

    // Close detail panel if this photo is selected
    if (detailPhoto?.id === photo.id) {
      setDetailPhoto(null);
    }

    // Close lightbox if this photo is open
    if (lightboxPhoto?.id === photo.id) {
      setLightboxPhoto(null);
    }

    try {
      await removeFavorite(photo.id);
    } catch {
      // Revert on error
      setRemovedIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(photo.id);
        return newSet;
      });
    }
  }, [detailPhoto, lightboxPhoto, removeFavorite]);

  const handleToggleFavorite = useCallback((photo: Photo) => {
    // On favorites page, toggling always means removing
    handleRemoveFavorite(photo);
  }, [handleRemoveFavorite]);

  return (
    <>
      <main className="flex-1 overflow-y-auto bg-background-light dark:bg-background-dark p-4 md:p-6 lg:p-8 pb-20 lg:pb-8 scroll-smooth">
        <div className="w-full flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="text-[#111318] dark:text-white text-3xl md:text-4xl font-black leading-tight tracking-[-0.033em]">
                Favorites
              </h1>
              <p className="text-[#616f89] dark:text-gray-400 text-base font-normal">
                {loading ? "Loading..." : error ? "Error loading favorites" : `${photos.length} photos`}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
                <p className="text-[#616f89] dark:text-gray-400">Loading favorites...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-4 text-center">
                <span className="material-symbols-outlined text-[48px] text-red-500">error</span>
                <p className="text-[#616f89] dark:text-gray-400">Failed to load favorites</p>
                <p className="text-sm text-[#9aa2b1]">{error.message}</p>
              </div>
            </div>
          ) : photos.length === 0 ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-4 text-center">
                <span className="material-symbols-outlined text-[48px] text-[#9aa2b1]">favorite</span>
                <p className="text-[#616f89] dark:text-gray-400">No favorites yet</p>
                <p className="text-sm text-[#9aa2b1]">Click the heart icon on any photo to add it to favorites</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3 md:gap-4">
              {photos.map((photo) => {
                const isSelected = detailPhoto?.id === photo.id;

                return (
                  <div
                    key={photo.id}
                    onClick={() => handlePhotoClick(photo)}
                    className={`group relative aspect-[4/3] bg-gray-200 dark:bg-gray-800 rounded-lg overflow-hidden cursor-pointer shadow-sm transition-all duration-300 ${
                      isSelected
                        ? "ring-4 ring-primary ring-offset-2 ring-offset-background-light dark:ring-offset-background-dark"
                        : "hover:shadow-lg"
                    }`}
                  >
                    <div
                      className={`absolute inset-0 bg-cover bg-center transition-transform duration-500 ${
                        isSelected ? "scale-105" : "group-hover:scale-105"
                      }`}
                      style={{ backgroundImage: `url("${photo.url}")` }}
                    />

                    {/* Hover Overlay */}
                    <div
                      className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent transition-opacity duration-200 flex flex-col justify-end p-3 ${
                        isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                      }`}
                    >
                      <div className="flex justify-between items-end">
                        <p className="text-white text-xs font-medium truncate">{photo.name}</p>
                        <button
                          className="text-red-500 hover:text-red-400 transition-colors"
                          onClick={(e) => handleRemoveFavorite(photo, e)}
                        >
                          <span
                            className="material-symbols-outlined text-[20px]"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            favorite
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Selection Circle */}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePhotoInfo(photo);
                      }}
                      className={`absolute top-2 left-2 transition-opacity cursor-pointer ${
                        isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                      }`}
                    >
                      {isSelected ? (
                        <div className="size-5 rounded-full border-2 border-primary bg-primary flex items-center justify-center">
                          <span className="material-symbols-outlined text-white text-[14px] font-bold">check</span>
                        </div>
                      ) : (
                        <div className="size-5 rounded-full border-2 border-white bg-black/20 hover:bg-primary hover:border-primary" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Photo Detail Panel */}
      <PhotoDetailPanel photo={detailPhoto} onClose={handleCloseDetailPanel} onToggleFavorite={handleToggleFavorite} />

      {/* Fullscreen Lightbox */}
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
