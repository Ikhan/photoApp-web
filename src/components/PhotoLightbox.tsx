import { useEffect, useCallback, useState } from "react";
import { type Photo } from "./PhotoDetailPanel";
import { downloadPhoto } from "../api";

interface PhotoLightboxProps {
  photo: Photo | null;
  allPhotos: Photo[];
  onClose: () => void;
  onPhotoChange: (photo: Photo) => void;
  onToggleFavorite?: (photo: Photo) => void;
}

type ZoomLevel = "fit" | "full";

export default function PhotoLightbox({
  photo,
  allPhotos,
  onClose,
  onPhotoChange,
  onToggleFavorite,
}: PhotoLightboxProps) {
  const [zoomLevel, setZoomLevel] = useState<ZoomLevel>("fit");
  const [isImageLoading, setIsImageLoading] = useState(false);

  const currentIndex = photo ? allPhotos.findIndex((p) => p.id === photo.id) : -1;
  const totalPhotos = allPhotos.length;

  // Reset zoom when photo changes
  useEffect(() => {
    setZoomLevel("fit");
  }, [photo?.id]);

  const goToPrevious = useCallback(() => {
    if (currentIndex > 0) {
      onPhotoChange(allPhotos[currentIndex - 1]);
    }
  }, [currentIndex, onPhotoChange, allPhotos]);

  const goToNext = useCallback(() => {
    if (currentIndex < totalPhotos - 1) {
      onPhotoChange(allPhotos[currentIndex + 1]);
    }
  }, [currentIndex, totalPhotos, onPhotoChange, allPhotos]);

  const toggleZoom = useCallback(() => {
    if (zoomLevel === "fit") {
      setIsImageLoading(true);
      setZoomLevel("full");
    } else {
      setZoomLevel("fit");
    }
  }, [zoomLevel]);

  const handleDownload = useCallback(() => {
    if (photo) {
      downloadPhoto(photo.id, photo.name);
    }
  }, [photo]);

  const handleToggleFavorite = useCallback(() => {
    if (photo && onToggleFavorite) {
      onToggleFavorite(photo);
    }
  }, [photo, onToggleFavorite]);

  // Keyboard navigation
  useEffect(() => {
    if (!photo) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "Escape":
          onClose();
          break;
        case "ArrowLeft":
          goToPrevious();
          break;
        case "ArrowRight":
          goToNext();
          break;
        case " ": // Space to toggle zoom
          e.preventDefault();
          toggleZoom();
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [photo, onClose, goToPrevious, goToNext, toggleZoom]);

  if (!photo) return null;

  const imageUrl = zoomLevel === "fit" ? photo.previewUrl : photo.fullUrl;

  // Debug logging
  console.log("Lightbox zoom:", zoomLevel, "URL:", imageUrl);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white/95 backdrop-blur-md">
      {/* Top Bar */}
      <div className="flex items-center justify-center px-4 py-4 relative">
        <div className="flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2">
          <span className="text-gray-700 text-sm font-medium">{photo.date}</span>
          <span className="text-gray-400">•</span>
          <span className="text-gray-500 text-sm">{photo.time}</span>
        </div>
        <button
          onClick={onClose}
          className="absolute right-4 flex items-center justify-center size-10 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
        >
          <span className="material-symbols-outlined text-[24px]">close</span>
        </button>
      </div>

      {/* Main Image Area */}
      <div
        className={`flex-1 flex items-center justify-center relative px-16 ${
          zoomLevel === "full" ? "overflow-auto" : ""
        }`}
      >
        {/* Previous Button */}
        <button
          onClick={goToPrevious}
          disabled={currentIndex === 0}
          className={`absolute left-4 z-10 flex items-center justify-center size-12 rounded-full bg-white shadow-lg border border-gray-200 text-gray-600 hover:text-gray-900 transition-all ${
            currentIndex === 0 ? "opacity-30 cursor-not-allowed" : "hover:scale-105 hover:shadow-xl"
          }`}
        >
          <span className="material-symbols-outlined text-[28px]">chevron_left</span>
        </button>

        {/* Image */}
        <div
          className={`flex items-center justify-center ${
            zoomLevel === "full" ? "cursor-zoom-out" : "cursor-zoom-in"
          }`}
          onClick={toggleZoom}
        >
          {isImageLoading && zoomLevel === "full" && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent"></div>
            </div>
          )}
          {photo.isVideo ? (
            <div className="relative">
              <img
                src={photo.previewUrl}
                alt={photo.alt}
                className="max-h-[calc(100vh-200px)] max-w-full object-contain rounded-xl shadow-2xl"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="size-20 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center cursor-pointer hover:bg-black/40 transition-colors">
                  <span className="material-symbols-outlined text-white text-[48px]">play_arrow</span>
                </div>
              </div>
            </div>
          ) : (
            <img
              src={imageUrl}
              alt={photo.alt}
              onLoad={() => setIsImageLoading(false)}
              onError={(e) => {
                console.error("Failed to load image:", imageUrl);
                console.error("Photo object:", photo);
              }}
              className={`object-contain rounded-xl shadow-2xl transition-all ${
                zoomLevel === "fit"
                  ? "max-h-[calc(100vh-200px)] max-w-full"
                  : "max-w-none"
              }`}
            />
          )}
        </div>

        {/* Next Button */}
        <button
          onClick={goToNext}
          disabled={currentIndex === totalPhotos - 1}
          className={`absolute right-4 z-10 flex items-center justify-center size-12 rounded-full bg-white shadow-lg border border-gray-200 text-gray-600 hover:text-gray-900 transition-all ${
            currentIndex === totalPhotos - 1 ? "opacity-30 cursor-not-allowed" : "hover:scale-105 hover:shadow-xl"
          }`}
        >
          <span className="material-symbols-outlined text-[28px]">chevron_right</span>
        </button>
      </div>

      {/* Bottom Toolbar */}
      <div className="flex items-center px-6 py-4 bg-white border-t border-gray-100">
        {/* Left: File info - fixed width */}
        <div className="flex items-center gap-3 w-[280px] flex-shrink-0">
          <div className="flex flex-col w-[120px] flex-shrink-0">
            <span className="text-gray-900 text-sm font-semibold truncate">{photo.name}</span>
            <span className="text-gray-400 text-xs">{currentIndex + 1} / {totalPhotos}</span>
          </div>
          <div className="h-5 w-px bg-gray-200 flex-shrink-0" />
          <div className="flex items-center gap-0.5 flex-shrink-0">
            <button
              onClick={handleToggleFavorite}
              className={`flex items-center justify-center w-8 h-8 bg-transparent hover:bg-gray-100 rounded-full transition-colors ${
                photo.isFavorite ? "text-red-500" : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <span
                className="material-symbols-outlined text-[20px]"
                style={photo.isFavorite ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                favorite
              </span>
            </button>
            <button className="flex items-center justify-center w-8 h-8 bg-transparent hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors">
              <span className="material-symbols-outlined text-[20px]">info</span>
            </button>
            <button className="flex items-center justify-center w-8 h-8 bg-transparent hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors">
              <span className="material-symbols-outlined text-[20px]">share</span>
            </button>
          </div>
        </div>

        {/* Center: Zoom controls - centered */}
        <div className="flex-1 flex justify-center">
          <div className="flex items-center gap-1 border border-gray-200 rounded-full px-2 py-1">
            <button
              onClick={() => setZoomLevel("fit")}
              className={`flex items-center justify-center w-7 h-7 rounded-full transition-colors ${
                zoomLevel === "fit"
                  ? "bg-gray-200 text-gray-700"
                  : "bg-transparent text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">fit_screen</span>
            </button>
            <span className="text-gray-500 text-sm font-medium w-16 text-center">
              {zoomLevel === "fit" ? "Fit" : "100%"}
            </span>
            <button
              onClick={() => {
                setIsImageLoading(true);
                setZoomLevel("full");
              }}
              className={`flex items-center justify-center w-7 h-7 rounded-full transition-colors ${
                zoomLevel === "full"
                  ? "bg-gray-200 text-gray-700"
                  : "bg-transparent text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">zoom_in</span>
            </button>
          </div>
        </div>

        {/* Right: Keyboard shortcuts + Download - fixed width */}
        <div className="flex items-center justify-end gap-4 w-[280px] flex-shrink-0">
          <div className="hidden md:flex items-center gap-3 text-gray-400 text-xs font-medium">
            <span className="uppercase tracking-wide">Esc Close</span>
            <span className="uppercase tracking-wide">← → Nav</span>
            <span className="uppercase tracking-wide">Space Zoom</span>
          </div>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary hover:bg-blue-600 text-white text-sm font-medium transition-colors shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            Download
          </button>
        </div>
      </div>
    </div>
  );
}
