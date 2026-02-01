import { createFileRoute, Link } from "@tanstack/react-router";
import { useAlbums } from "../../hooks";

export const Route = createFileRoute("/albums/")({
  component: AlbumsPage,
});

function AlbumsPage() {
  const { data, loading, error } = useAlbums({ pageSize: 50 });

  return (
    <main className="flex-1 overflow-y-auto bg-background-light dark:bg-background-dark p-4 md:p-6 lg:p-8 pb-20 lg:pb-8 scroll-smooth">
      <div className="w-full flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-[#111318] dark:text-white text-3xl md:text-4xl font-black leading-tight tracking-[-0.033em]">
              Albums
            </h1>
            <p className="text-[#616f89] dark:text-gray-400 text-base font-normal">
              {loading ? "Loading..." : error ? "Error loading albums" : `${data?.total ?? 0} albums`}
            </p>
          </div>
          <button className="flex items-center justify-center gap-2 rounded-xl h-12 px-6 bg-primary hover:bg-blue-600 text-white text-base font-semibold shadow-lg shadow-blue-500/30 transition-all hover:scale-[1.02] active:scale-95">
            <span className="material-symbols-outlined text-[22px]">add_circle</span>
            <span>Create New Album</span>
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-4">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
              <p className="text-[#616f89] dark:text-gray-400">Loading albums...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-4 text-center">
              <span className="material-symbols-outlined text-[48px] text-red-500">error</span>
              <p className="text-[#616f89] dark:text-gray-400">Failed to load albums</p>
              <p className="text-sm text-[#9aa2b1]">{error.message}</p>
            </div>
          </div>
        ) : !data?.albums.length ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-4 text-center">
              <span className="material-symbols-outlined text-[48px] text-[#9aa2b1]">folder_open</span>
              <p className="text-[#616f89] dark:text-gray-400">No albums yet</p>
              <p className="text-sm text-[#9aa2b1]">Scan a folder to create albums</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
            {data.albums.map((album) => (
              <Link
                key={album.id}
                to="/albums/$albumId"
                params={{ albumId: String(album.id) }}
                className="flex flex-col gap-3 group cursor-pointer"
              >
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-gray-200 dark:bg-gray-800 shadow-md">
                  <div
                    className="w-full h-full bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                    style={{ backgroundColor: '#e5e7eb' }}
                  >
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="material-symbols-outlined text-[64px] text-gray-400">folder</span>
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="material-symbols-outlined text-white text-4xl">folder_open</span>
                  </div>
                </div>
                <div className="flex flex-col px-1">
                  <h3 className="text-lg font-bold text-[#111318] dark:text-white group-hover:text-primary transition-colors">
                    {album.name}
                  </h3>
                  <p className="text-sm text-[#616f89] dark:text-gray-400">{album.photoCount} photos</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
