# PhotoApp

A modern photo management web application for organizing, viewing, and managing your photo library.

## Features

- **Photo Library** - Browse all your photos in one place with support for grid and list views
- **Albums** - Organize photos into albums based on folder structure
- **Favorites** - Mark photos as favorites for quick access
- **Folder Scanning** - Import photos by scanning directories on your system
- **Photo Lightbox** - Full-screen photo viewer with keyboard navigation
- **Detail Panel** - View photo metadata including file size, dimensions, and dates
- **Dark Mode** - Toggle between light and dark themes
- **Responsive Design** - Works on desktop, tablet, and mobile devices

## Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type-safe JavaScript
- **Vite** - Build tool and dev server
- **TanStack Router** - Type-safe client-side routing
- **Tailwind CSS** - Utility-first CSS framework

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Backend API server running (see backend documentation)

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`.

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |

## Project Structure

```
src/
├── api/           # API client and type definitions
├── components/    # Reusable UI components
│   ├── GridView.tsx
│   ├── ListView.tsx
│   ├── PhotoDetailPanel.tsx
│   ├── PhotoLightbox.tsx
│   └── FolderScanModal.tsx
├── hooks/         # Custom React hooks
│   └── api/       # API-related hooks
├── routes/        # Page components (TanStack Router)
│   ├── index.tsx        # All Photos page
│   ├── albums/          # Albums pages
│   ├── favorites.tsx    # Favorites page
│   └── __root.tsx       # Root layout
└── main.tsx       # Application entry point
```

## API Integration

The app connects to a backend API for:

- **Photos** - CRUD operations with pagination and sorting
- **Albums** - Album listing and photo retrieval
- **Favorites** - Add/remove photos from favorites
- **Folders** - Browse filesystem and scan directories for photos

## Configuration

Create a `.env` file in the project root to configure the API endpoint:

```env
VITE_API_URL=http://localhost:8080/api
```

## License

MIT
