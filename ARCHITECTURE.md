# PhotoApp Architecture (Web-Based)

## Overview

A **web-based** local photo management application with a backend server for file system access. Scans folders, treats subfolders as albums, and handles large photo libraries (1M+ photos) efficiently.

**Deployment**: Runs locally on user's machine (localhost), not hosted on the internet.

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              BROWSER (localhost:5173)                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                         FRONTEND (React + Vite)                        │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌────────────┐  │ │
│  │  │   Photos     │  │   Albums     │  │   Search     │  │  Settings  │  │ │
│  │  │   Gallery    │  │   Browser    │  │   & Filter   │  │   Panel    │  │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  └────────────┘  │ │
│  │                           │                                            │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐   │ │
│  │  │              Virtual Scroll / Lazy Loading Layer                │   │ │
│  │  └─────────────────────────────────────────────────────────────────┘   │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                    │                                         │
│                                    │ HTTP REST API + WebSocket               │
│                                    ▼                                         │
└─────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     │ localhost:3001
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         BACKEND SERVER (Node.js/Bun)                         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                         API LAYER (Express/Fastify/Hono)               │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌────────────┐  │ │
│  │  │  /api/photos │  │ /api/albums  │  │  /api/scan   │  │ /api/thumb │  │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  └────────────┘  │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                    │                                         │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                         SERVICE LAYER                                  │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌────────────┐  │ │
│  │  │    Folder    │  │   Thumbnail  │  │     File     │  │   EXIF     │  │ │
│  │  │   Scanner    │  │   Generator  │  │   Watcher    │  │   Reader   │  │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  └────────────┘  │ │
│  │                           │                                            │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐   │ │
│  │  │              Worker Threads (Parallel Processing)               │   │ │
│  │  └─────────────────────────────────────────────────────────────────┘   │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                    │                                         │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                         DATA LAYER                                     │ │
│  │  ┌──────────────────────┐      ┌──────────────────────────────────┐   │ │
│  │  │   SQLite Database    │      │      Thumbnail Cache             │   │ │
│  │  │  ┌────────────────┐  │      │   ┌────────────────────────┐     │   │ │
│  │  │  │ photos         │  │      │   │  ./data/thumbs/        │     │   │ │
│  │  │  │ albums         │  │      │   │  ├── sm/ (150px)       │     │   │ │
│  │  │  │ folder_paths   │  │      │   │  ├── md/ (400px)       │     │   │ │
│  │  │  │ scan_history   │  │      │   │  └── lg/ (800px)       │     │   │ │
│  │  │  └────────────────┘  │      │   └────────────────────────┘     │   │ │
│  │  └──────────────────────┘      └──────────────────────────────────┘   │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                    │                                         │
└────────────────────────────────────│─────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          FILE SYSTEM                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │  /Users/photos/                    (Local Disk)                     │    │
│  │  ├── Summer 2023/        ──────►   Album: "Summer 2023"             │    │
│  │  │   ├── beach_001.jpg                                              │    │
│  │  │   └── beach_002.jpg                                              │    │
│  │  ├── Family/             ──────►   Album: "Family"                  │    │
│  │  └── ...                                                            │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │  //NAS/photos/                     (Network Attached Storage)       │    │
│  │  ├── 2020/               ──────►   Album: "2020"                    │    │
│  │  ├── 2021/               ──────►   Album: "2021"                    │    │
│  │  └── ...                           (1M+ photos)                     │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer | Technology | Reason |
|-------|-----------|--------|
| Frontend | React + TypeScript + Vite | Current setup, fast HMR |
| Routing | TanStack Router | Already implemented |
| State | Zustand or TanStack Query | Server state caching |
| Virtual Scroll | @tanstack/react-virtual | Handle large lists |
| Backend | **Bun** or Node.js | Fast runtime, native file APIs |
| API Framework | Hono (Bun) or Fastify (Node) | Fast, TypeScript-first |
| Database | better-sqlite3 / Bun SQLite | Synchronous, fast |
| Thumbnails | Sharp | High-performance image processing |
| File Watching | chokidar | Cross-platform file events |
| WebSocket | ws / Bun native | Real-time scan progress |

**Recommendation: Bun** - 3x faster than Node.js for file I/O, native SQLite support.

---

## API Design

### REST Endpoints

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           REST API ENDPOINTS                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  FOLDER PATHS (Watched Directories)                                     │
│  ─────────────────────────────────────────────────────────────────────  │
│  GET    /api/folders              List all watched folders              │
│  POST   /api/folders              Add a folder path to watch            │
│  DELETE /api/folders/:id          Remove a watched folder               │
│  POST   /api/folders/:id/scan     Trigger scan for a folder             │
│                                                                         │
│  ALBUMS                                                                 │
│  ─────────────────────────────────────────────────────────────────────  │
│  GET    /api/albums               List all albums (paginated)           │
│  GET    /api/albums/:id           Get album details                     │
│  GET    /api/albums/:id/photos    Get photos in album (paginated)       │
│                                                                         │
│  PHOTOS                                                                 │
│  ─────────────────────────────────────────────────────────────────────  │
│  GET    /api/photos               List all photos (paginated)           │
│  GET    /api/photos/:id           Get photo details + EXIF              │
│  GET    /api/photos/:id/thumb/:size  Get thumbnail (sm/md/lg)           │
│  GET    /api/photos/:id/full      Get full-resolution image             │
│  PATCH  /api/photos/:id           Update photo (favorite, etc)          │
│                                                                         │
│  SCAN                                                                   │
│  ─────────────────────────────────────────────────────────────────────  │
│  POST   /api/scan                 Start full scan                       │
│  GET    /api/scan/status          Get current scan status               │
│  POST   /api/scan/stop            Stop ongoing scan                     │
│                                                                         │
│  SEARCH                                                                 │
│  ─────────────────────────────────────────────────────────────────────  │
│  GET    /api/search?q=...         Search photos by name, date, etc      │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### WebSocket Events (Real-time Updates)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         WEBSOCKET EVENTS (ws://localhost:3001/ws)       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Server → Client                                                        │
│  ─────────────────────────────────────────────────────────────────────  │
│  scan:started     { folderId, totalEstimate }                           │
│  scan:progress    { folderId, scanned, found, phase }                   │
│  scan:completed   { folderId, photosAdded, photosRemoved, duration }    │
│  scan:error       { folderId, error }                                   │
│                                                                         │
│  thumb:generated  { photoId, sizes: ['sm', 'md'] }                      │
│                                                                         │
│  file:added       { photo }           (from file watcher)               │
│  file:removed     { photoId, path }                                     │
│  file:modified    { photo }                                             │
│                                                                         │
│  Client → Server                                                        │
│  ─────────────────────────────────────────────────────────────────────  │
│  subscribe:scan   { folderId }        Subscribe to scan progress        │
│  subscribe:folder { folderId }        Subscribe to folder changes       │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Database Schema

```sql
-- Watched folder paths (user-configured root directories)
CREATE TABLE folder_paths (
    id INTEGER PRIMARY KEY,
    path TEXT UNIQUE NOT NULL,
    alias TEXT,                    -- User-friendly name
    is_active BOOLEAN DEFAULT 1,
    last_scanned_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Albums (auto-detected from subfolders)
CREATE TABLE albums (
    id INTEGER PRIMARY KEY,
    folder_path_id INTEGER REFERENCES folder_paths(id),
    path TEXT UNIQUE NOT NULL,     -- Full path to folder
    name TEXT NOT NULL,            -- Folder name (album name)
    parent_album_id INTEGER REFERENCES albums(id),  -- For nested folders
    photo_count INTEGER DEFAULT 0,
    cover_photo_id INTEGER,
    depth INTEGER DEFAULT 0,       -- Nesting level from root
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME
);

-- Photos index (metadata cache)
CREATE TABLE photos (
    id INTEGER PRIMARY KEY,
    album_id INTEGER REFERENCES albums(id),
    path TEXT UNIQUE NOT NULL,     -- Full file path
    filename TEXT NOT NULL,
    extension TEXT NOT NULL,       -- jpg, png, heic, etc.
    size_bytes INTEGER,
    width INTEGER,
    height INTEGER,

    -- EXIF metadata (cached)
    date_taken DATETIME,
    camera_make TEXT,
    camera_model TEXT,
    iso INTEGER,
    aperture REAL,
    shutter_speed TEXT,
    focal_length REAL,
    gps_lat REAL,
    gps_lng REAL,

    -- For change detection
    file_modified_at DATETIME,     -- From filesystem
    file_hash TEXT,                -- Optional: for duplicate detection

    -- App metadata
    is_favorite BOOLEAN DEFAULT 0,
    is_hidden BOOLEAN DEFAULT 0,
    thumb_sm BOOLEAN DEFAULT 0,    -- Thumbnail generated flags
    thumb_md BOOLEAN DEFAULT 0,
    thumb_lg BOOLEAN DEFAULT 0,

    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME
);

-- Scan history
CREATE TABLE scan_history (
    id INTEGER PRIMARY KEY,
    folder_path_id INTEGER REFERENCES folder_paths(id),
    started_at DATETIME,
    completed_at DATETIME,
    photos_found INTEGER,
    photos_added INTEGER,
    photos_removed INTEGER,
    photos_updated INTEGER,
    status TEXT                    -- 'running', 'completed', 'failed'
);

-- Indexes for fast queries
CREATE INDEX idx_photos_album ON photos(album_id);
CREATE INDEX idx_photos_date ON photos(date_taken);
CREATE INDEX idx_photos_path ON photos(path);
CREATE INDEX idx_photos_filename ON photos(filename);
CREATE INDEX idx_albums_path ON albums(path);
CREATE INDEX idx_albums_parent ON albums(parent_album_id);
CREATE INDEX idx_albums_folder ON albums(folder_path_id);
```

---

## Scanning Strategy for 1M+ Photos

### Scan Flow Diagram

```
┌──────────────────────────────────────────────────────────────────────────┐
│                    USER CLICKS "SCAN" BUTTON                             │
└──────────────────────────────────────────────────────────────────────────┘
                                    │
                    POST /api/folders/:id/scan
                                    │
                                    ▼
┌──────────────────────────────────────────────────────────────────────────┐
│  PHASE 1: Directory Walk (Worker Thread)                ~30 sec for 1M  │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │  • Use fs.opendir() with recursive option (Node 20+)               │ │
│  │  • Or fast-glob / fdir for older Node                              │ │
│  │  • Filter: jpg, jpeg, png, gif, webp, heic, raw, mp4, mov          │ │
│  │  • Collect: path, filename, size, mtime                            │ │
│  │  • Stream results via WebSocket every 1000 files                   │ │
│  └────────────────────────────────────────────────────────────────────┘ │
│                                                                          │
│  WebSocket: scan:progress { scanned: 50000, found: 48000, phase: 1 }    │
└──────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌──────────────────────────────────────────────────────────────────────────┐
│  PHASE 2: Database Sync (Batch Operations)              ~60 sec for 1M  │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │  • Compare found files with existing DB records                    │ │
│  │  • Batch INSERT new photos (5000 per transaction)                  │ │
│  │  • Batch UPDATE modified photos                                    │ │
│  │  • Mark missing photos as deleted                                  │ │
│  │  • Update album photo counts                                       │ │
│  └────────────────────────────────────────────────────────────────────┘ │
│                                                                          │
│  WebSocket: scan:progress { phase: 2, added: 1200, updated: 50 }        │
└──────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌──────────────────────────────────────────────────────────────────────────┐
│  PHASE 3: Background Jobs (Non-blocking)                     Continuous │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │                                                                    │ │
│  │  ┌─────────────────────┐     ┌─────────────────────┐              │ │
│  │  │  Thumbnail Queue    │     │    EXIF Queue       │              │ │
│  │  │  ─────────────────  │     │  ─────────────────  │              │ │
│  │  │  • Priority: visible│     │  • Lower priority   │              │ │
│  │  │  • Generate sm first│     │  • Batch read       │              │ │
│  │  │  • Then md, lg      │     │  • Update DB        │              │ │
│  │  │  • WebP format      │     │                     │              │ │
│  │  └─────────────────────┘     └─────────────────────┘              │ │
│  │                                                                    │ │
│  └────────────────────────────────────────────────────────────────────┘ │
│                                                                          │
│  WebSocket: thumb:generated { photoId: 123, sizes: ['sm'] }             │
└──────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌──────────────────────────────────────────────────────────────────────────┐
│  COMPLETE                                                                │
│  WebSocket: scan:completed { photosAdded: 1200, duration: "1m 32s" }    │
└──────────────────────────────────────────────────────────────────────────┘
```

### Performance Benchmarks (Expected)

| Operation | 10K Photos | 100K Photos | 1M Photos |
|-----------|------------|-------------|-----------|
| Directory scan | ~1s | ~5s | ~30s |
| DB sync | ~2s | ~15s | ~90s |
| **Total initial scan** | **~3s** | **~20s** | **~2min** |
| Incremental scan (no changes) | ~0.5s | ~3s | ~20s |
| Thumbnail (visible, ~100) | ~5s | ~5s | ~5s |
| Full thumbnail generation | ~30s | ~5min | ~50min* |

*Thumbnails generated in background, don't block UI

---

## Frontend Data Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           REACT FRONTEND                                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │                    TanStack Query (Data Fetching)                 │  │
│  │  ┌─────────────────────────────────────────────────────────────┐  │  │
│  │  │  useQuery(['albums'])        → GET /api/albums              │  │  │
│  │  │  useQuery(['photos', albumId, page]) → GET /api/albums/:id/photos │  │
│  │  │  useQuery(['photo', id])     → GET /api/photos/:id          │  │  │
│  │  │  useMutation(scanFolder)     → POST /api/folders/:id/scan   │  │  │
│  │  └─────────────────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────────┘  │
│                              │                                          │
│                              ▼                                          │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │                    Zustand Store (UI State)                       │  │
│  │  ┌─────────────────────────────────────────────────────────────┐  │  │
│  │  │  • selectedPhotos: Set<number>                              │  │  │
│  │  │  • viewMode: 'grid' | 'list'                                │  │  │
│  │  │  • lightboxPhoto: Photo | null                              │  │  │
│  │  │  • scanProgress: { status, current, total } | null          │  │  │
│  │  │  • sidebarOpen: boolean                                     │  │  │
│  │  └─────────────────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────────┘  │
│                              │                                          │
│                              ▼                                          │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │                    WebSocket Hook (Real-time)                     │  │
│  │  ┌─────────────────────────────────────────────────────────────┐  │  │
│  │  │  useScanProgress(folderId)                                  │  │  │
│  │  │    → Subscribes to scan:progress events                     │  │  │
│  │  │    → Updates scanProgress in store                          │  │  │
│  │  │    → Invalidates queries on scan:completed                  │  │  │
│  │  └─────────────────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────────┘  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Thumbnail Serving Strategy

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      THUMBNAIL REQUEST FLOW                             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   Browser requests: GET /api/photos/123/thumb/sm                        │
│                              │                                          │
│                              ▼                                          │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │  1. Check thumbnail cache: ./data/thumbs/sm/123.webp            │   │
│   │     └── EXISTS? → Return cached file (fast path)                │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│                              │ NOT EXISTS                               │
│                              ▼                                          │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │  2. Generate on-demand:                                         │   │
│   │     • Read original from: /path/to/photo.jpg                    │   │
│   │     • Resize with Sharp: 150px (sm), 400px (md), 800px (lg)     │   │
│   │     • Save to cache as WebP                                     │   │
│   │     • Return generated thumbnail                                │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│                              │                                          │
│                              ▼                                          │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │  Response Headers:                                              │   │
│   │    Content-Type: image/webp                                     │   │
│   │    Cache-Control: public, max-age=31536000 (1 year)             │   │
│   │    ETag: "123-sm-1704067200"                                    │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘

Thumbnail Sizes:
┌────────┬──────────┬─────────────────────────────────────┐
│ Size   │ Pixels   │ Use Case                            │
├────────┼──────────┼─────────────────────────────────────┤
│ sm     │ 150px    │ Grid view thumbnails                │
│ md     │ 400px    │ Hover preview, list view            │
│ lg     │ 800px    │ Lightbox preview before full load   │
│ full   │ original │ Full resolution viewing             │
└────────┴──────────┴─────────────────────────────────────┘
```

---

## Virtual Scrolling Strategy

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        VIRTUAL SCROLL WINDOW                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   Total Photos: 1,000,000                                               │
│   Grid: 6 columns × N rows                                              │
│   Visible rows: ~10 (based on viewport)                                 │
│   Buffer rows: 5 above + 5 below                                        │
│                                                                         │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │                    Photos 1-1000 (not rendered)                 │   │
│   │                           ▲ scroll up                           │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │  ░░░░░░  Buffer zone (5 rows)   - thumbnails pre-fetching       │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │  ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐                      │   │
│   │  │ 📷 │ │ 📷 │ │ 📷 │ │ 📷 │ │ 📷 │ │ 📷 │  ← VISIBLE          │   │
│   │  └────┘ └────┘ └────┘ └────┘ └────┘ └────┘                      │   │
│   │  ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐                      │   │
│   │  │ 📷 │ │ 📷 │ │ 📷 │ │ 📷 │ │ 📷 │ │ 📷 │  ← VISIBLE          │   │
│   │  └────┘ └────┘ └────┘ └────┘ └────┘ └────┘                      │   │
│   │  ... (10 visible rows total = 60 photos)                        │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │  ░░░░░░  Buffer zone (5 rows)   - thumbnails pre-fetching       │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │                 Photos 2000-1000000 (not rendered)              │   │
│   │                           ▼ scroll down                         │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│   Memory Usage: ~120 photo elements in DOM (20 rows × 6 cols)           │
│   API Pagination: Fetch 200 photos per page as user scrolls             │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

**Library:** `@tanstack/react-virtual`

---

## Project Structure

```
photoapp/
├── src/                              # React Frontend
│   ├── components/
│   │   ├── PhotoGrid/
│   │   │   ├── PhotoGrid.tsx         # Virtual scroll grid
│   │   │   ├── PhotoGridItem.tsx
│   │   │   └── useVirtualGrid.ts
│   │   ├── AlbumBrowser/
│   │   ├── PhotoLightbox/
│   │   └── Settings/
│   │       └── FolderManager.tsx     # Add/remove watched folders
│   ├── hooks/
│   │   ├── usePhotos.ts              # TanStack Query hooks
│   │   ├── useAlbums.ts
│   │   ├── useScanProgress.ts        # WebSocket subscription
│   │   └── useWebSocket.ts
│   ├── stores/
│   │   └── uiStore.ts                # Zustand store
│   ├── api/
│   │   └── client.ts                 # API client (fetch wrapper)
│   ├── routes/                       # TanStack Router (existing)
│   │   ├── __root.tsx
│   │   ├── index.tsx
│   │   ├── albums/
│   │   │   ├── index.tsx
│   │   │   └── $albumId.tsx
│   │   └── settings.tsx
│   └── main.tsx
│
├── server/                           # Backend Server
│   ├── index.ts                      # Server entry point
│   ├── routes/
│   │   ├── folders.ts                # Folder management endpoints
│   │   ├── albums.ts
│   │   ├── photos.ts
│   │   ├── scan.ts
│   │   └── thumbnails.ts
│   ├── services/
│   │   ├── scanner.ts                # Directory scanning logic
│   │   ├── thumbnailGenerator.ts     # Sharp-based thumbnail generation
│   │   ├── exifReader.ts             # EXIF metadata extraction
│   │   └── fileWatcher.ts            # chokidar file watching
│   ├── db/
│   │   ├── index.ts                  # SQLite connection
│   │   ├── schema.ts                 # Table definitions
│   │   └── migrations/
│   ├── workers/
│   │   ├── scanWorker.ts             # Worker thread for scanning
│   │   └── thumbnailWorker.ts        # Worker thread for thumbnails
│   └── websocket.ts                  # WebSocket server
│
├── data/                             # Generated data (gitignored)
│   ├── photoapp.db                   # SQLite database
│   └── thumbs/                       # Thumbnail cache
│       ├── sm/
│       ├── md/
│       └── lg/
│
├── package.json
├── vite.config.ts
├── tsconfig.json
└── ARCHITECTURE.md
```

---

## Running the App

### Development

```bash
# Terminal 1: Start backend server
cd server && bun run dev
# → Server running at http://localhost:3001

# Terminal 2: Start frontend
bun run dev
# → Frontend at http://localhost:5173
```

### Production (Local)

```bash
# Build frontend
bun run build

# Start server (serves both API and static files)
bun run server
# → App running at http://localhost:3001
```

### Single Command (with concurrently)

```bash
# package.json script
bun run start
# → Starts both frontend dev server and backend
```

---

## NAS Considerations

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     NAS-SPECIFIC OPTIMIZATIONS                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  1. NETWORK LATENCY                                                     │
│     • Batch stat operations (get multiple file stats in one call)       │
│     • Use streaming directory reads                                     │
│     • Increase batch sizes for DB operations                            │
│     • Add request timeouts with retry logic                             │
│                                                                         │
│  2. THUMBNAIL STRATEGY                                                  │
│     ┌─────────────────────────────────────────────────────────────────┐ │
│     │  Option A: Stream partial file (faster)                         │ │
│     │  • JPEG: Read first 64KB for embedded thumbnail                 │ │
│     │  • If no embedded thumb, queue for full generation              │ │
│     │                                                                 │ │
│     │  Option B: Copy-then-generate                                   │ │
│     │  • Copy file to local temp directory                            │ │
│     │  • Generate thumbnail locally                                   │ │
│     │  • Delete temp file                                             │ │
│     └─────────────────────────────────────────────────────────────────┘ │
│                                                                         │
│  3. OFFLINE MODE                                                        │
│     • All thumbnails cached locally (survives NAS disconnect)           │
│     • Database has all metadata (browsable offline)                     │
│     • Show "offline" badge when NAS unavailable                         │
│     • Queue favorite/edit actions for sync when reconnected             │
│                                                                         │
│  4. CONNECTION HANDLING                                                 │
│     • Detect NAS availability before operations                         │
│     • Graceful timeout handling (don't freeze UI)                       │
│     • Resume interrupted scans from last checkpoint                     │
│     • Show connection status in UI                                      │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Implementation Phases

### Phase 1: Backend Foundation
- [ ] Set up Bun/Node server with Hono/Fastify
- [ ] Implement SQLite database with schema
- [ ] Create folder management API endpoints
- [ ] Implement basic folder scanning (paths only)
- [ ] Add thumbnail generation endpoint

### Phase 2: Frontend Integration
- [ ] Set up TanStack Query for data fetching
- [ ] Create Settings page with folder management UI
- [ ] Connect albums/photos pages to real API
- [ ] Implement virtual scroll grid

### Phase 3: Real-time Features
- [ ] Add WebSocket server for scan progress
- [ ] Implement scan progress UI
- [ ] Add file watcher for live updates
- [ ] Background thumbnail generation queue

### Phase 4: Performance & Polish
- [ ] Worker threads for parallel scanning
- [ ] Incremental scan optimization
- [ ] EXIF metadata extraction
- [ ] Search and filtering
- [ ] Offline mode handling

---

## Key Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Runtime | Bun | 3x faster than Node for file I/O, native SQLite |
| API Framework | Hono | Fast, TypeScript-first, works great with Bun |
| Database | SQLite | No external server, fast, handles millions of rows |
| Thumbnail Format | WebP | 30% smaller than JPEG, good quality |
| Thumbnail Storage | File system | Easier to serve, survives DB issues |
| Real-time | WebSocket | Native support in Bun, low latency |
| State Management | TanStack Query + Zustand | Server state vs UI state separation |
| Virtual Scroll | TanStack Virtual | Battle-tested, good React integration |

---

## Summary

This web-based architecture provides:

1. **Local-first**: Runs entirely on localhost, no cloud dependency
2. **Fast scanning**: Worker threads + batch operations for 1M+ photos
3. **Responsive UI**: Virtual scrolling, lazy loading, real-time progress
4. **Offline capable**: Local thumbnail cache, metadata in SQLite
5. **NAS friendly**: Handles network latency, connection drops gracefully

The key insight: **separate concerns** - fast path scanning first, background processing for thumbnails/EXIF, and on-demand generation for immediate needs.
