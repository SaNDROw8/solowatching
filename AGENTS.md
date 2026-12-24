# AGENTS.md — SoloWatching

> Detailed architecture, environment quirks, git/PR state, and cleanup notes: see `PROJECT_CONTEXT.md`.

## What this is
A client-only React + TypeScript + Vite + Tailwind v4 app for tracking movies, TV series, and anime. It is a personal tracker, **not** a streaming platform: no playback or streaming. Titles are entered **manually** through a form and stored in the browser's **IndexedDB**. Posters can be picked from local files, or looked up automatically in the add dialog through free keyless sources (Shikimori, Wikipedia and MyAnimeList via Jikan for anime; TVMaze and Wikipedia for series; Wikipedia for movies); downloaded posters are stored as `Blob`s on the entry. Don't add auth, a backend, cloud databases, paid services, API keys, media catalogs, metadata lookups, online search, or other external APIs unless the user asks for them.

## Layout
- `src/navigation.ts`: the single source of truth for pages (`PageId`, label, path, icon, description). To add a page, add it here and add a case in `renderPage` in `src/App.tsx`.
- `src/hooks/useRoute.ts`: a minimal History API router (`pathname`, `hash`, `navigate`). Unknown paths fall back to the Dashboard.
- `src/components/layout/`: `Sidebar` (flat list, fixed on `lg+`, a drawer on smaller screens), `Header` (page heading and search with Ctrl/⌘+K), `Logo`.
- `src/components/ui/`: small reusable primitives (`AppLink`, `Card`, `Button`, `EmptyState`, `SectionCard`, `StatCard`, `FilterTabs`).
- `src/media.ts`: the `MediaEntry` type, categories (`movie`, `series`, `anime`), and statuses (`planned`, `watching`, `completed`, `on-hold`, `dropped`) with their labels.
- `src/lib/mediaDb.ts`: a minimal IndexedDB wrapper (database `solowatching`, store `media`). Posters are stored as `Blob`s on the entry.
- `src/lib/posterSearch.ts`: free keyless poster lookup used by the add dialog (Shikimori/Wikipedia/Jikan for anime, TVMaze/Wikipedia for series, Wikipedia for movies); downloads the image as a `Blob`.
- `src/lib/backup.ts`: builds a JSON backup of the library (posters embedded as data URLs), validates/imports a backup file (converting posters back to blobs), and downloads it from Settings.
- `src/hooks/useMediaLibrary.ts`: loads the library once in `App` and exposes `save`, `remove`, and `restore` (replaces the library from a backup). Entries are passed down as props.
- `src/components/media/`: `MediaCard`, `MediaListItem`, `Poster`, `StatusBadge`, and `MediaFormDialog`, the add/edit form (only the add form runs automatic poster lookup; manual poster choice or removal disables it). `App` renders it once and pages open it through `onAdd` and `onOpen`.
- `src/pages/`: one file per page. `LibraryPage` is the single Library section with all titles; it filters by category (Movies, TV Series, Anime), status, and search. There are no separate category pages or nav items.

## Conventions
- Theme tokens live in `src/index.css` under `@theme`: `canvas`, `sidebar`, `card`, `line`, `primary`, `ink`, `muted`. Use them (`bg-card`, `border-line`, `text-muted`) instead of hex values. Keep the look flat and minimal: hairline `border-line` borders, no decorative gradients, glows, or backdrop blur.
- Keep components small and typed with explicit props interfaces. Use local `useState`, not a global state library.
- Never show fake media records or invented statistics. When data is missing, show an empty state.
- Search state lives in `App` and is passed to the Library page, which filters by title.
