import { type Photo } from "./PhotoDetailPanel";
import type { PhotoGroup } from "../api/adapters";

interface GridViewProps {
  photoGroups: PhotoGroup[];
  selectedPhoto: Photo | null;
  onPhotoClick: (photo: Photo) => void;
  onPhotoInfo: (photo: Photo) => void;
  onToggleFavorite?: (photo: Photo) => void;
}

export default function GridView({ photoGroups, selectedPhoto, onPhotoClick, onPhotoInfo, onToggleFavorite }: GridViewProps) {
  return (
    <>
      {photoGroups.map((group) => (
        <div key={group.title} className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <h2 className="text-[#111318] dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">
              {group.title}
            </h2>
            <span className="text-[#9aa2b1] dark:text-gray-500 text-sm font-medium">{group.dateRange}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3 md:gap-4">
            {group.photos.map((photo) => {
              const isSelected = selectedPhoto?.id === photo.id;

              return (
                <div
                  key={photo.id}
                  onClick={() => onPhotoClick(photo)}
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
                    data-alt={photo.alt}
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
                        className={`transition-colors ${
                          photo.isFavorite ? "text-red-500 hover:text-red-400" : "text-white hover:text-red-400"
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite?.(photo);
                        }}
                      >
                        <span
                          className="material-symbols-outlined text-[20px]"
                          style={photo.isFavorite ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        >
                          favorite
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Selection Checkbox - Click to show info panel */}
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      onPhotoInfo(photo);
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

                  {/* RAW Badge */}
                  {photo.isRaw && (
                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm rounded-md px-1.5 py-0.5 shadow-sm">
                      <span className="text-[10px] font-bold text-gray-800 uppercase">RAW</span>
                    </div>
                  )}

                  {/* Video Overlay */}
                  {photo.isVideo && (
                    <>
                      <div className="absolute inset-0 flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity">
                        <div className="size-10 rounded-full bg-white/30 backdrop-blur-md flex items-center justify-center">
                          <span className="material-symbols-outlined text-white text-[24px]">play_arrow</span>
                        </div>
                      </div>
                      <div className="absolute bottom-2 right-2 bg-black/50 backdrop-blur-sm rounded px-1.5 py-0.5">
                        <span className="text-[10px] font-medium text-white">{photo.duration}</span>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
}
