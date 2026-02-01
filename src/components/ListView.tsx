import { type Photo } from "./PhotoDetailPanel";
import type { PhotoGroup } from "../api/adapters";

interface ListViewProps {
  photoGroups: PhotoGroup[];
  selectedPhoto: Photo | null;
  onPhotoClick: (photo: Photo) => void;
  onPhotoInfo: (photo: Photo) => void;
  onToggleFavorite?: (photo: Photo) => void;
}

function PhotoRow({
  photo,
  isSelected,
  onClick,
  onInfo,
  onToggleFavorite,
}: {
  photo: Photo;
  isSelected: boolean;
  onClick: () => void;
  onInfo: () => void;
  onToggleFavorite?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`group flex items-center gap-4 p-2 rounded-lg transition-colors cursor-pointer border-b border-transparent hover:border-transparent hover:shadow-sm ${
        isSelected
          ? "bg-primary/10 dark:bg-primary/20"
          : "hover:bg-white dark:hover:bg-gray-800/60"
      }`}
    >
      <div
        onClick={(e) => {
          e.stopPropagation();
          onInfo();
        }}
        className="flex items-center justify-center pl-1 cursor-pointer"
      >
        {isSelected ? (
          <div className="size-5 rounded-full border-2 border-primary bg-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-white text-[14px] font-bold">check</span>
          </div>
        ) : (
          <div className="size-5 rounded-full border-2 border-gray-300 dark:border-gray-600 bg-transparent group-hover:border-primary group-hover:bg-white/10 transition-colors" />
        )}
      </div>
      <div className="h-12 w-16 rounded overflow-hidden bg-gray-200 dark:bg-gray-700 flex-shrink-0 relative">
        <div
          className="absolute inset-0 bg-cover bg-center"
          data-alt={photo.alt}
          style={{ backgroundImage: `url("${photo.url}")` }}
        />
        {photo.isRaw && (
          <div className="absolute top-0.5 right-0.5 bg-white/90 backdrop-blur-sm rounded px-1 py-0 shadow-sm">
            <span className="text-[8px] font-bold text-gray-800 uppercase">RAW</span>
          </div>
        )}
        {photo.isVideo && (
          <>
            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
              <div className="size-6 rounded-full bg-white/30 backdrop-blur-md flex items-center justify-center">
                <span className="material-symbols-outlined text-white text-[16px]">play_arrow</span>
              </div>
            </div>
            <div className="absolute bottom-1 right-1 bg-black/50 backdrop-blur-sm rounded px-1 py-0">
              <span className="text-[8px] font-medium text-white">{photo.duration}</span>
            </div>
          </>
        )}
      </div>
      <div className="flex-1 min-w-0 flex flex-col justify-center px-2">
        <p className="text-sm font-medium text-[#111318] dark:text-white truncate">{photo.name}</p>
        <p className="text-xs text-[#616f89] dark:text-gray-500 md:hidden">{photo.size}</p>
      </div>
      <div className="w-40 text-sm text-[#616f89] dark:text-gray-400 hidden md:flex items-center">
        {photo.date}, {photo.time}
      </div>
      <div className="w-24 text-sm text-[#616f89] dark:text-gray-400 text-right hidden sm:flex items-center justify-end font-variant-numeric tabular-nums">
        {photo.size}
      </div>
      <div className="w-10 flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          className={`${
            photo.isFavorite ? "text-red-500 hover:text-red-600" : "text-[#9aa2b1] hover:text-red-500"
          } transition-colors`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite?.();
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
  );
}

export default function ListView({ photoGroups, selectedPhoto, onPhotoClick, onPhotoInfo, onToggleFavorite }: ListViewProps) {
  return (
    <div className="flex flex-col gap-2">
      {/* Table Header - Desktop only */}
      <div className="hidden md:flex items-center gap-4 px-3 py-2 border-b border-[#e2e8f0] dark:border-gray-800 text-xs font-semibold text-[#616f89] dark:text-gray-500 uppercase tracking-wider">
        <div className="w-5"></div>
        <div className="w-16"></div>
        <div className="flex-1 pl-2">Name</div>
        <div className="w-40">Date Added</div>
        <div className="w-24 text-right">Size</div>
        <div className="w-10"></div>
      </div>

      {/* Photo Groups */}
      {photoGroups.map((group) => (
        <div key={group.title} className="flex flex-col gap-2">
          <div className="flex items-center gap-2 px-3 mt-4">
            <h2 className="text-[#111318] dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">
              {group.title}
            </h2>
            <span className="text-[#9aa2b1] dark:text-gray-500 text-sm font-medium">{group.dateRange}</span>
          </div>
          <div className="flex flex-col gap-1">
            {group.photos.map((photo) => (
              <PhotoRow
                key={photo.id}
                photo={photo}
                isSelected={selectedPhoto?.id === photo.id}
                onClick={() => onPhotoClick(photo)}
                onInfo={() => onPhotoInfo(photo)}
                onToggleFavorite={() => onToggleFavorite?.(photo)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
