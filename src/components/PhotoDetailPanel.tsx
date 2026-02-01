import { downloadPhoto } from "../api";

export interface Photo {
  id: number;
  name: string;
  alt: string;
  url: string; // Thumbnail URL for grid view
  previewUrl: string; // Preview URL for lightbox
  fullUrl: string; // Full resolution URL
  date: string;
  time: string;
  size: string;
  dimensions: string;
  path: string;
  camera: string;
  location: string;
  type: string;
  isFavorite?: boolean;
  isRaw?: boolean;
  isVideo?: boolean;
  duration?: string;
}

interface PhotoDetailPanelProps {
  photo: Photo | null;
  onClose: () => void;
  onToggleFavorite?: (photo: Photo) => void;
}

export default function PhotoDetailPanel({ photo, onClose, onToggleFavorite }: PhotoDetailPanelProps) {
  if (!photo) return null;

  return (
    <aside className="flex flex-col w-80 border-l border-[#e2e8f0] dark:border-gray-800 bg-white dark:bg-[#111318] flex-none z-10 overflow-y-auto shadow-xl">
      <div className="flex items-center justify-between p-4 border-b border-[#e2e8f0] dark:border-gray-800">
        <h3 className="text-sm font-semibold text-[#111318] dark:text-white uppercase tracking-wide">Info</h3>
        <button
          onClick={onClose}
          className="text-[#616f89] dark:text-gray-400 hover:text-[#111318] dark:hover:text-white transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>
      </div>

      <div className="p-5 flex flex-col gap-6">
        {/* Photo Preview */}
        <div className="aspect-[4/3] rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800 shadow-sm border border-[#e2e8f0] dark:border-gray-700">
          <div
            className="w-full h-full bg-cover bg-center"
            style={{ backgroundImage: `url("${photo.url}")` }}
          />
        </div>

        {/* Photo Info */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h4 className="text-lg font-bold text-[#111318] dark:text-white break-all leading-tight">
              {photo.name}
            </h4>
            <p className="text-sm text-[#616f89] dark:text-gray-400">{photo.type}</p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <span className="material-symbols-outlined text-[#9aa2b1] text-[20px]">calendar_today</span>
              <div className="flex flex-col">
                <span className="text-[#111318] dark:text-gray-200 font-medium">{photo.date}</span>
                <span className="text-[#616f89] dark:text-gray-500 text-xs">{photo.time}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <span className="material-symbols-outlined text-[#9aa2b1] text-[20px]">hard_drive</span>
              <span className="text-[#111318] dark:text-gray-200 font-medium">{photo.size}</span>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <span className="material-symbols-outlined text-[#9aa2b1] text-[20px]">photo_size_select_actual</span>
              <span className="text-[#111318] dark:text-gray-200 font-medium">{photo.dimensions}</span>
            </div>

            <div className="flex items-start gap-3 text-sm">
              <span className="material-symbols-outlined text-[#9aa2b1] text-[20px] mt-0.5">folder</span>
              <span className="text-[#111318] dark:text-gray-200 font-medium break-all leading-snug">
                {photo.path}
              </span>
            </div>

            <div className="flex items-start gap-3 text-sm">
              <span className="material-symbols-outlined text-[#9aa2b1] text-[20px] mt-0.5">camera</span>
              <span className="text-[#111318] dark:text-gray-200 font-medium break-all leading-snug">
                {photo.camera}
              </span>
            </div>

            <div className="flex items-start gap-3 text-sm">
              <span className="material-symbols-outlined text-[#9aa2b1] text-[20px] mt-0.5">location_on</span>
              <span className="text-[#111318] dark:text-gray-200 font-medium break-all leading-snug">
                {photo.location}
              </span>
            </div>
          </div>
        </div>

        <div className="h-px bg-[#e2e8f0] dark:bg-gray-800 w-full" />

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <button className="flex w-full items-center justify-center gap-2 rounded-lg py-2.5 bg-primary hover:bg-blue-600 text-white font-medium shadow-sm transition-all active:scale-[0.98]">
            <span className="material-symbols-outlined text-[20px]">open_in_new</span>
            Open
          </button>

          <div className="flex gap-3">
            <button
              onClick={() => onToggleFavorite?.(photo)}
              className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 border font-medium transition-colors shadow-sm ${
                photo.isFavorite
                  ? "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30"
                  : "bg-white dark:bg-gray-800 border-[#e2e8f0] dark:border-gray-700 text-[#111318] dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700"
              }`}
            >
              <span
                className="material-symbols-outlined text-[20px]"
                style={photo.isFavorite ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                favorite
              </span>
              {photo.isFavorite ? "Unfavorite" : "Favorite"}
            </button>
            <button
              onClick={() => downloadPhoto(photo.id, photo.name)}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 bg-white dark:bg-gray-800 border border-[#e2e8f0] dark:border-gray-700 text-[#111318] dark:text-white font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm"
            >
              <span className="material-symbols-outlined text-[20px]">download</span>
              Download
            </button>
          </div>

          <button className="flex w-full items-center justify-center gap-2 rounded-lg py-2.5 bg-white dark:bg-gray-800 border border-[#e2e8f0] dark:border-gray-700 text-red-600 dark:text-red-400 font-medium hover:bg-red-50 dark:hover:bg-red-900/20 hover:border-red-200 dark:hover:border-red-900 transition-colors shadow-sm">
            <span className="material-symbols-outlined text-[20px]">delete</span>
            Delete
          </button>
        </div>
      </div>
    </aside>
  );
}
