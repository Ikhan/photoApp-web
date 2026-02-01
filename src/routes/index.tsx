import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useCallback } from "react";
import GridView from "../components/GridView";
import ListView from "../components/ListView";
import PhotoDetailPanel, { type Photo } from "../components/PhotoDetailPanel";
import PhotoLightbox from "../components/PhotoLightbox";
import FolderScanModal from "../components/FolderScanModal";
import { usePhotos, useFavoriteActions, useFolders, useScanFolder } from "../hooks";
import { mapApiPhotosToUiPhotos, groupPhotosByDate } from "../api";

export const Route = createFileRoute("/")({
  component: PhotosPage,
});

function PhotosPage() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [lightboxPhoto, setLightboxPhoto] = useState<Photo | null>(null);
  const [detailPhoto, setDetailPhoto] = useState<Photo | null>(null);
  const [localFavorites, setLocalFavorites] = useState<Record<number, boolean>>({});
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [isRescanning, setIsRescanning] = useState(false);

  const { data, loading, error, refetch } = usePhotos({ pageSize: 100 });
  const { addFavorite, removeFavorite } = useFavoriteActions();
  const { data: foldersData } = useFolders();
  const { scan } = useScanFolder();

  const handleRescan = useCallback(async () => {
    if (!foldersData?.folders.length || isRescanning) return;

    setIsRescanning(true);
    try {
      // Re-scan all existing folders
      for (const folder of foldersData.folders) {
        await scan({ path: folder.path, alias: folder.alias });
      }
      // Refresh photos list
      await refetch();
    } finally {
      setIsRescanning(false);
    }
  }, [foldersData?.folders, isRescanning, scan, refetch]);

  const handleToggleFavorite = useCallback(async (photo: Photo) => {
    const currentState = localFavorites[photo.id] ?? photo.isFavorite ?? false;
    const newState = !currentState;

    // Optimistic update
    setLocalFavorites(prev => ({ ...prev, [photo.id]: newState }));

    // Update detail photo if it's the same
    if (detailPhoto?.id === photo.id) {
      setDetailPhoto(prev => prev ? { ...prev, isFavorite: newState } : null);
    }

    // API call in background
    try {
      if (newState) {
        await addFavorite(photo.id);
      } else {
        await removeFavorite(photo.id);
      }
    } catch {
      // Revert on error
      setLocalFavorites(prev => ({ ...prev, [photo.id]: currentState }));
      if (detailPhoto?.id === photo.id) {
        setDetailPhoto(prev => prev ? { ...prev, isFavorite: currentState } : null);
      }
    }
  }, [localFavorites, detailPhoto, addFavorite, removeFavorite]);

  const photoGroups = useMemo(() => {
    if (!data?.photos) return [];
    const uiPhotos = mapApiPhotosToUiPhotos(data.photos);
    // Apply local favorite state
    const photosWithLocalState = uiPhotos.map(photo => ({
      ...photo,
      isFavorite: localFavorites[photo.id] ?? photo.isFavorite,
    }));
    return groupPhotosByDate(photosWithLocalState);
  }, [data?.photos, localFavorites]);

  const allPhotos = useMemo(() => {
    return photoGroups.flatMap(g => g.photos);
  }, [photoGroups]);

  // Click on image → open lightbox
  const handlePhotoClick = (photo: Photo) => {
    setLightboxPhoto(photo);
  };

  // Click on circle → toggle detail panel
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

  return (
    <>
      <main className="flex-1 overflow-y-auto bg-background-light dark:bg-background-dark p-4 md:p-6 lg:p-8 pb-20 lg:pb-8 scroll-smooth">
        <div className="w-full flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="text-[#111318] dark:text-white text-3xl md:text-4xl font-black leading-tight tracking-[-0.033em]">
                All Photos
              </h1>
              <p className="text-[#616f89] dark:text-gray-400 text-base font-normal">
                {loading ? "Loading..." : error ? "Error loading photos" : `${data?.total ?? 0} items`}
              </p>
            </div>

            <div className="flex gap-3">
              <div className="flex gap-1">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`flex size-10 cursor-pointer items-center justify-center overflow-hidden rounded-lg transition-colors ${
                    viewMode === "grid"
                      ? "bg-[#e2e8f0] dark:bg-gray-700 text-primary"
                      : "bg-[#f0f2f4] dark:bg-gray-800 text-[#111318] dark:text-white hover:bg-[#e2e8f0] dark:hover:bg-gray-700"
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">grid_view</span>
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`flex size-10 cursor-pointer items-center justify-center overflow-hidden rounded-lg transition-colors ${
                    viewMode === "list"
                      ? "bg-[#e2e8f0] dark:bg-gray-700 text-primary"
                      : "bg-[#f0f2f4] dark:bg-gray-800 text-[#111318] dark:text-white hover:bg-[#e2e8f0] dark:hover:bg-gray-700"
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">view_list</span>
                </button>
              </div>
              <button
                onClick={handleRescan}
                disabled={isRescanning || !foldersData?.folders.length}
                className="flex items-center justify-center rounded-lg h-10 px-4 bg-white dark:bg-gray-800 border border-[#e2e8f0] dark:border-gray-700 text-[#111318] dark:text-white text-sm font-semibold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                title={foldersData?.folders.length ? "Re-scan all folders for new photos" : "No folders to scan"}
              >
                {isRescanning ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-400 border-t-transparent" />
                ) : (
                  <span className="material-symbols-outlined text-[20px]">refresh</span>
                )}
              </button>
              <button
                onClick={() => setIsScanModalOpen(true)}
                className="flex items-center justify-center gap-2 rounded-lg h-10 px-5 bg-primary hover:bg-blue-600 text-white text-sm font-semibold shadow-md shadow-blue-500/20 transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-[18px]">folder_open</span>
                <span>Scan Folder</span>
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
                <p className="text-[#616f89] dark:text-gray-400">Loading photos...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-4 text-center">
                <span className="material-symbols-outlined text-[48px] text-red-500">error</span>
                <p className="text-[#616f89] dark:text-gray-400">Failed to load photos</p>
                <p className="text-sm text-[#9aa2b1]">{error.message}</p>
              </div>
            </div>
          ) : photoGroups.length === 0 ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-4 text-center">
                <span className="material-symbols-outlined text-[48px] text-[#9aa2b1]">photo_library</span>
                <p className="text-[#616f89] dark:text-gray-400">No photos yet</p>
                <p className="text-sm text-[#9aa2b1]">Scan a folder to add photos</p>
              </div>
            </div>
          ) : viewMode === "grid" ? (
            <GridView
              photoGroups={photoGroups}
              selectedPhoto={detailPhoto}
              onPhotoClick={handlePhotoClick}
              onPhotoInfo={handlePhotoInfo}
              onToggleFavorite={handleToggleFavorite}
            />
          ) : (
            <ListView
              photoGroups={photoGroups}
              selectedPhoto={detailPhoto}
              onPhotoClick={handlePhotoClick}
              onPhotoInfo={handlePhotoInfo}
              onToggleFavorite={handleToggleFavorite}
            />
          )}
        </div>
      </main>

      {/* Photo Detail Panel */}
      <PhotoDetailPanel photo={detailPhoto} onClose={handleCloseDetailPanel} onToggleFavorite={handleToggleFavorite} />

      {/* Fullscreen Lightbox */}
      <PhotoLightbox
        photo={lightboxPhoto}
        allPhotos={allPhotos}
        onClose={handleCloseLightbox}
        onPhotoChange={handlePhotoClick}
        onToggleFavorite={handleToggleFavorite}
      />

      {/* Folder Scan Modal */}
      <FolderScanModal
        isOpen={isScanModalOpen}
        onClose={() => setIsScanModalOpen(false)}
        onScanComplete={() => {
          refetch();
          setIsScanModalOpen(false);
        }}
      />
    </>
  );
}
