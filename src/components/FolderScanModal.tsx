import { useState, useCallback, useEffect } from "react";
import { useBrowseFolders, useScanFolder, useFolders } from "../hooks";

interface FolderScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanComplete?: () => void;
}

export default function FolderScanModal({
  isOpen,
  onClose,
  onScanComplete,
}: FolderScanModalProps) {
  const [currentPath, setCurrentPath] = useState<string>("");
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [alias, setAlias] = useState("");

  const { data: browseData, loading: browsing, error: browseError, browse } = useBrowseFolders();
  const { data: scanResult, loading: scanning, error: scanError, scan, reset: resetScan } = useScanFolder();
  const { data: foldersData, refetch: refetchFolders } = useFolders();

  // Browse to initial path when modal opens
  useEffect(() => {
    if (isOpen) {
      browse();
      resetScan();
      setSelectedPath(null);
      setAlias("");
    }
  }, [isOpen, browse, resetScan]);

  // Update current path from browse response
  useEffect(() => {
    if (browseData?.path) {
      setCurrentPath(browseData.path);
    }
  }, [browseData?.path]);

  const handleFolderClick = useCallback((folderName: string) => {
    const newPath = currentPath ? `${currentPath}/${folderName}` : folderName;
    browse(newPath);
    setSelectedPath(null);
  }, [currentPath, browse]);

  const handleGoUp = useCallback(() => {
    if (!currentPath) return;
    const parentPath = currentPath.split("/").slice(0, -1).join("/");
    browse(parentPath || undefined);
    setSelectedPath(null);
  }, [currentPath, browse]);

  const handleSelectFolder = useCallback((folderName: string) => {
    const fullPath = currentPath ? `${currentPath}/${folderName}` : folderName;
    setSelectedPath(fullPath);
    // Pre-fill alias with folder name
    setAlias(folderName);
  }, [currentPath]);

  const handleSelectCurrentFolder = useCallback(() => {
    if (currentPath) {
      setSelectedPath(currentPath);
      const folderName = currentPath.split("/").pop() || currentPath;
      setAlias(folderName);
    }
  }, [currentPath]);

  const handleScan = useCallback(async () => {
    if (!selectedPath) return;

    const result = await scan({
      path: selectedPath,
      alias: alias || undefined,
    });

    if (result) {
      refetchFolders();
      onScanComplete?.();
    }
  }, [selectedPath, alias, scan, refetchFolders, onScanComplete]);

  const handleClose = useCallback(() => {
    resetScan();
    setSelectedPath(null);
    setAlias("");
    onClose();
  }, [onClose, resetScan]);

  if (!isOpen) return null;

  const isAlreadyScanned = foldersData?.folders.some(f => f.path === selectedPath);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col m-4">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Scan Folder for Photos
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Browse and select a folder to scan for photos
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <span className="material-symbols-outlined text-gray-500">close</span>
          </button>
        </div>

        {/* Scan Result */}
        {scanResult && (
          <div className="px-6 py-4 bg-green-50 dark:bg-green-900/20 border-b border-green-200 dark:border-green-800">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-green-600 dark:text-green-400">check_circle</span>
              <div className="flex-1">
                <p className="text-green-800 dark:text-green-200 font-medium">
                  Scan complete!
                </p>
                <p className="text-sm text-green-700 dark:text-green-300">
                  Found {scanResult.photosFound} photos, added {scanResult.photosAdded} new photos
                  {scanResult.albumsAdded > 0 && `, created ${scanResult.albumsAdded} albums`}
                </p>
              </div>
              <button
                onClick={handleClose}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        )}

        {/* Path Breadcrumb */}
        <div className="px-6 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 text-sm">
            <button
              onClick={() => browse()}
              className="text-primary hover:underline font-medium"
            >
              Root
            </button>
            {currentPath && currentPath.split("/").filter(Boolean).map((segment, index, arr) => (
              <div key={index} className="flex items-center gap-2">
                <span className="text-gray-400">/</span>
                <button
                  onClick={() => {
                    const path = arr.slice(0, index + 1).join("/");
                    browse(path.startsWith("/") ? path : `/${path}`);
                  }}
                  className="text-gray-700 dark:text-gray-300 hover:text-primary hover:underline truncate max-w-[150px]"
                >
                  {segment}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Folder List */}
        <div className="flex-1 overflow-y-auto p-4">
          {browseError ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <span className="material-symbols-outlined text-[48px] text-red-500 mb-4">error</span>
              <p className="text-gray-700 dark:text-gray-300 font-medium">Failed to browse folder</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{browseError.message}</p>
            </div>
          ) : browsing ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent"></div>
            </div>
          ) : (
            <div className="space-y-1">
              {/* Go Up Button */}
              {currentPath && (
                <button
                  onClick={handleGoUp}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <span className="material-symbols-outlined text-gray-400">arrow_upward</span>
                  <span className="text-gray-600 dark:text-gray-400 font-medium">..</span>
                </button>
              )}

              {/* Select Current Folder Button */}
              {currentPath && (
                <button
                  onClick={handleSelectCurrentFolder}
                  className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg border-2 transition-all ${
                    selectedPath === currentPath
                      ? "border-primary bg-primary/10"
                      : "border-dashed border-gray-300 dark:border-gray-600 hover:border-primary hover:bg-primary/5"
                  }`}
                >
                  <span className="material-symbols-outlined text-primary">folder_open</span>
                  <span className="flex-1 text-left">
                    <span className="text-gray-900 dark:text-white font-medium">Select this folder</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400 block truncate">
                      {currentPath}
                    </span>
                  </span>
                  {selectedPath === currentPath && (
                    <span className="material-symbols-outlined text-primary">check_circle</span>
                  )}
                </button>
              )}

              {/* Folders */}
              {browseData?.folders.filter(f => f.isDir).map((folder) => {
                const fullPath = currentPath ? `${currentPath}/${folder.name}` : folder.name;
                const isSelected = selectedPath === fullPath;

                return (
                  <div
                    key={folder.name}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                      isSelected
                        ? "bg-primary/10 ring-2 ring-primary"
                        : "hover:bg-gray-100 dark:hover:bg-gray-800"
                    }`}
                  >
                    <button
                      onClick={() => handleFolderClick(folder.name)}
                      className="flex items-center gap-3 flex-1"
                    >
                      <span className="material-symbols-outlined text-yellow-500">folder</span>
                      <span className="text-gray-900 dark:text-white font-medium truncate">
                        {folder.name}
                      </span>
                    </button>
                    <button
                      onClick={() => handleSelectFolder(folder.name)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        isSelected
                          ? "bg-primary text-white"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-primary hover:text-white"
                      }`}
                    >
                      {isSelected ? "Selected" : "Select"}
                    </button>
                  </div>
                );
              })}

              {/* Empty State */}
              {!browsing && browseData?.folders.filter(f => f.isDir).length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <span className="material-symbols-outlined text-[48px] text-gray-300 mb-4">folder_off</span>
                  <p className="text-gray-500 dark:text-gray-400">No subfolders here</p>
                  {currentPath && (
                    <button
                      onClick={handleSelectCurrentFolder}
                      className="mt-4 px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
                    >
                      Select this folder
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {selectedPath && !scanResult && (
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">
                    Folder alias (optional)
                  </label>
                  <input
                    type="text"
                    value={alias}
                    onChange={(e) => setAlias(e.target.value)}
                    placeholder="e.g., Photos 2024"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  <span className="font-medium">Selected:</span> {selectedPath}
                  {isAlreadyScanned && (
                    <span className="ml-2 text-yellow-600 dark:text-yellow-400">(already scanned)</span>
                  )}
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setSelectedPath(null)}
                    className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    Clear
                  </button>
                  <button
                    onClick={handleScan}
                    disabled={scanning}
                    className="flex items-center gap-2 px-6 py-2 rounded-lg bg-primary hover:bg-blue-600 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {scanning ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                        Scanning...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[18px]">search</span>
                        Scan Folder
                      </>
                    )}
                  </button>
                </div>
              </div>

              {scanError && (
                <div className="flex items-center gap-2 text-red-600 dark:text-red-400 text-sm">
                  <span className="material-symbols-outlined text-[18px]">error</span>
                  {scanError.message}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
