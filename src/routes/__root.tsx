import { createRootRoute, Link, Outlet, useLocation } from "@tanstack/react-router";

export const Route = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  const location = useLocation();
  const currentPath = location.pathname;

  const isActive = (path: string) => currentPath === path;

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden">
      {/* Header */}
      <header className="flex flex-none items-center justify-between whitespace-nowrap border-b border-solid border-[#e2e8f0] dark:border-gray-800 bg-white dark:bg-[#111318] px-4 md:px-6 py-3 z-20 shadow-sm">
        <div className="flex items-center gap-4 md:gap-8">
          <Link to="/" className="flex items-center gap-3 text-[#111318] dark:text-white">
            <div className="size-8 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined !text-[32px]">photo_library</span>
            </div>
            <h2 className="text-xl font-bold leading-tight tracking-[-0.015em]">PhotoApp</h2>
          </Link>

          <label className="hidden md:flex flex-col min-w-40 !h-10 w-96">
            <div className="flex w-full flex-1 items-stretch rounded-lg h-full group">
              <div className="text-[#616f89] dark:text-gray-400 flex border-none bg-[#f0f2f4] dark:bg-gray-800 items-center justify-center pl-4 rounded-l-lg border-r-0">
                <span className="material-symbols-outlined text-[20px]">search</span>
              </div>
              <input
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-[#111318] dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 border-none bg-[#f0f2f4] dark:bg-gray-800 focus:border-none h-full placeholder:text-[#616f89] px-3 rounded-l-none border-l-0 text-sm font-normal leading-normal transition-all"
                placeholder="Search memories, places, dates..."
              />
            </div>
          </label>
        </div>

        <div className="flex flex-1 justify-end gap-3 md:gap-6 items-center">
          <div className="flex gap-1 md:gap-2">
            <button className="flex size-9 md:size-10 cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-[#f0f2f4] dark:bg-gray-800 text-[#111318] dark:text-white hover:bg-[#e2e8f0] dark:hover:bg-gray-700 transition-colors">
              <span className="material-symbols-outlined text-[20px]">dark_mode</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 border-r border-[#e2e8f0] dark:border-gray-800 bg-white dark:bg-[#111318] p-4 justify-between overflow-y-auto">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <Link
                to="/"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg group transition-all ${
                  isActive("/")
                    ? "bg-primary/10 text-primary"
                    : "text-[#616f89] dark:text-gray-400 hover:bg-[#f0f2f4] dark:hover:bg-gray-800 hover:text-[#111318] dark:hover:text-white"
                }`}
              >
                <span className={`material-symbols-outlined text-[24px] group-hover:scale-110 transition-transform ${isActive("/") ? "fill-current" : ""}`}>
                  image
                </span>
                <p className={`text-sm leading-normal ${isActive("/") ? "font-semibold" : "font-medium"}`}>All Photos</p>
              </Link>

              <Link
                to="/albums"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg group transition-all ${
                  isActive("/albums")
                    ? "bg-primary/10 text-primary"
                    : "text-[#616f89] dark:text-gray-400 hover:bg-[#f0f2f4] dark:hover:bg-gray-800 hover:text-[#111318] dark:hover:text-white"
                }`}
              >
                <span className={`material-symbols-outlined text-[24px] group-hover:scale-110 transition-transform ${isActive("/albums") ? "fill-current" : ""}`}>
                  folder_open
                </span>
                <p className={`text-sm leading-normal ${isActive("/albums") ? "font-semibold" : "font-medium"}`}>Albums</p>
              </Link>

              <Link
                to="/favorites"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg group transition-all ${
                  isActive("/favorites")
                    ? "bg-primary/10 text-primary"
                    : "text-[#616f89] dark:text-gray-400 hover:bg-[#f0f2f4] dark:hover:bg-gray-800 hover:text-[#111318] dark:hover:text-white"
                }`}
              >
                <span className={`material-symbols-outlined text-[24px] group-hover:scale-110 transition-transform ${isActive("/favorites") ? "fill-current" : ""}`}>favorite</span>
                <p className={`text-sm leading-normal ${isActive("/favorites") ? "font-semibold" : "font-medium"}`}>Favorites</p>
              </Link>

              <Link
                to="/"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#616f89] dark:text-gray-400 hover:bg-[#f0f2f4] dark:hover:bg-gray-800 hover:text-[#111318] dark:hover:text-white group transition-all"
              >
                <span className="material-symbols-outlined text-[24px] group-hover:scale-110 transition-transform">delete</span>
                <p className="text-sm font-medium leading-normal">Trash</p>
              </Link>
            </div>

            <div className="h-px bg-[#f0f2f4] dark:bg-gray-800 mx-3" />

            <div className="flex flex-col gap-1">
              <p className="px-3 text-xs font-bold text-[#9aa2b1] uppercase tracking-wider mb-2">Library</p>

              <Link
                to="/"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#616f89] dark:text-gray-400 hover:bg-[#f0f2f4] dark:hover:bg-gray-800 hover:text-[#111318] dark:hover:text-white group transition-all"
              >
                <span className="material-symbols-outlined text-[24px]">schedule</span>
                <p className="text-sm font-medium leading-normal">Recent</p>
              </Link>

              <Link
                to="/"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#616f89] dark:text-gray-400 hover:bg-[#f0f2f4] dark:hover:bg-gray-800 hover:text-[#111318] dark:hover:text-white group transition-all"
              >
                <span className="material-symbols-outlined text-[24px]">location_on</span>
                <p className="text-sm font-medium leading-normal">Places</p>
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-4 mt-auto pt-4">
            <Link
              to="/"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#616f89] dark:text-gray-400 hover:bg-[#f0f2f4] dark:hover:bg-gray-800 hover:text-[#111318] dark:hover:text-white group transition-all"
            >
              <span className="material-symbols-outlined text-[24px]">settings</span>
              <p className="text-sm font-medium leading-normal">Settings</p>
            </Link>

            <div className="bg-[#f6f6f8] dark:bg-gray-800/50 rounded-xl p-4 border border-[#f0f2f4] dark:border-gray-800">
              <div className="flex flex-col gap-2">
                <div className="flex gap-6 justify-between items-end">
                  <p className="text-[#111318] dark:text-white text-sm font-semibold leading-normal">Storage</p>
                  <p className="text-primary text-xs font-bold">75%</p>
                </div>

                <div className="rounded-full bg-[#dbdfe6] dark:bg-gray-700 h-1.5 overflow-hidden">
                  <div className="h-full rounded-full bg-primary" style={{ width: "75%" }} />
                </div>

                <p className="text-[#616f89] dark:text-gray-400 text-xs font-normal leading-normal mt-1">15GB of 20GB used</p>
                <button className="text-primary text-xs font-semibold text-left mt-1 hover:underline">Upgrade Plan</button>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content - Outlet renders child routes */}
        <Outlet />
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="flex lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-[#111318] border-t border-[#e2e8f0] dark:border-gray-800 px-2 py-2 z-20">
        <Link to="/" className={`flex flex-1 flex-col items-center gap-1 py-1 ${isActive("/") ? "text-primary" : "text-[#616f89] dark:text-gray-400"}`}>
          <span className="material-symbols-outlined text-[24px]">image</span>
          <span className="text-[10px] font-medium">Photos</span>
        </Link>
        <Link to="/albums" className={`flex flex-1 flex-col items-center gap-1 py-1 ${isActive("/albums") ? "text-primary" : "text-[#616f89] dark:text-gray-400"}`}>
          <span className="material-symbols-outlined text-[24px]">folder_open</span>
          <span className="text-[10px] font-medium">Albums</span>
        </Link>
        <Link to="/favorites" className={`flex flex-1 flex-col items-center gap-1 py-1 ${isActive("/favorites") ? "text-primary" : "text-[#616f89] dark:text-gray-400"}`}>
          <span className={`material-symbols-outlined text-[24px] ${isActive("/favorites") ? "fill-current" : ""}`}>favorite</span>
          <span className="text-[10px] font-medium">Favorites</span>
        </Link>
        <Link to="/" className="flex flex-1 flex-col items-center gap-1 py-1 text-[#616f89] dark:text-gray-400">
          <span className="material-symbols-outlined text-[24px]">search</span>
          <span className="text-[10px] font-medium">Search</span>
        </Link>
        <Link to="/" className="flex flex-1 flex-col items-center gap-1 py-1 text-[#616f89] dark:text-gray-400">
          <span className="material-symbols-outlined text-[24px]">settings</span>
          <span className="text-[10px] font-medium">Settings</span>
        </Link>
      </nav>
    </div>
  );
}
