# AGENTS.md — SoloWatching

> Detailed architecture, environment quirks, git/PR state, and cleanup notes: see `PROJECT_CONTEXT.md`.

## What this is
A client-only React + TypeScript + Vite + Tailwind v4 app for tracking movies, TV series, and anime. It is a personal tracker, **not** a streaming platform: no playback or streaming. Titles are entered **manually** through a form or imported from a public Shikimori profile (nickname or profile link) via the free keyless Shikimori API, and stored in the browser's **IndexedDB**. Posters can be picked from local files, looked up automatically in the add dialog through free keyless sources (Shikimori, Wikipedia and MyAnimeList via Jikan for anime; TVMaze and Wikipedia for series; Wikipedia for movies), or downloaded with Shikimori imports; posters are stored as `Blob`s on the entry. Don't add auth, a backend, cloud databases, paid services, API keys, media catalogs, metadata lookups, online search, or other external APIs unless the user asks for them.

## Layout
- `vite.config.ts`: Vite + React + Tailwind; the production build uses base `/solowatching/` (dev uses `/`) and copies `dist/index.html` to `dist/404.html` for GitHub Pages deep links. `.github/workflows/deploy-pages.yml` automatically builds and publishes `dist/` to the `gh-pages` branch on every push to `main`/`feat/ui` (or manual dispatch); `npm run deploy` (`scripts/deploy-gh-pages.mjs`) is the local fallback.
- `src/navigation.ts`: the single source of truth for pages (`PageId`, path, icon); labels and descriptions live in `src/i18n.tsx` (`m.nav`). To add a page, add it here, add its text to both languages, and add a case in `renderPage` in `src/App.tsx`.
- `src/i18n.tsx`: lightweight typed translations (`en`, `ru`), `LanguageProvider`, and `useI18n()` (`language`, `setLanguage`, `m`). All user-facing copy goes through `m`. The chosen language is persisted in `localStorage` under `solowatching:language`; first load follows the browser language (`ru*` → Russian, otherwise English). The provider keeps `<html lang>` and the meta description in sync.
- `src/hooks/useRoute.ts`: a minimal History API router (`pathname`, `hash`, `navigate`). It strips the deployment base path from the browser URL (and `AppLink` / `navigate` re-add it via `src/lib/basePath.ts`), so keep in-app paths app-relative like `/library`. Unknown paths fall back to the Dashboard.
- `src/components/layout/`: `Sidebar` (flat list, fixed on `lg+`, a drawer on smaller screens, with a prominent language switch in the footer), `Header` (page heading and search with Ctrl/⌘+K), `Logo`.
- `src/components/ui/`: small reusable primitives (`AppLink`, `Card`, `Button`, `EmptyState`, `SectionCard`, `StatCard`, `FilterTabs`, `LanguageSwitch`).
- `src/media.ts`: the `MediaEntry` type, category and status IDs, icons, badge classes, and progress formatting; display labels live in `src/i18n.tsx`.
- `src/lib/mediaDb.ts`: a minimal IndexedDB wrapper (database `solowatching`, store `media`), including atomic multi-entry writes for imports. Posters are stored as `Blob`s on the entry.
- `src/lib/posterSearch.ts`: free keyless poster lookup used by the add dialog (Shikimori/Wikipedia/Jikan for anime, TVMaze/Wikipedia for series, Wikipedia for movies); downloads the image as a `Blob`.
- `src/lib/backup.ts`: builds a JSON backup of the library (posters embedded as data URLs), validates/imports a backup file (converting posters back to blobs), and downloads it from Settings. Parse errors use `BackupError` codes translated by the UI.
- `src/lib/shikimoriImport.ts`: parses a Shikimori nickname/profile link, fetches the public anime rates list (`shikimori.io/api/users/:id/anime_rates`), maps statuses/rating/episodes/year, downloads preview posters as blobs (bounded concurrency/timeout, failures don't block import), and merges with the library using stable `shikimori-anime-<id>` entry IDs (updates earlier imports, preserves favorites/notes/posters, skips manual same-title duplicates). Errors use `ShikimoriImportError` codes translated by the UI.
- `src/hooks/useMediaLibrary.ts`: loads the library once in `App` and exposes `save`, `remove`, `restore` (replaces the library from a backup), and `saveMany` (writes batch imports). Entries are passed down as props.
- `src/components/media/`: `MediaCard`, `MediaListItem`, `Poster`, `StatusBadge`, and `MediaFormDialog`, the add/edit form (only the add form runs automatic poster lookup; manual poster choice or removal disables it). `App` renders it once and pages open it through `onAdd` and `onOpen`.
- `src/pages/`: one file per page. `LibraryPage` is the single Library section with all titles; it filters by category (Movies, TV Series, Anime), status, and search. There are no separate category pages or nav items.

## Conventions
- Theme tokens live in `src/index.css` under `@theme`: `canvas`, `sidebar`, `card`, `line`, `primary`, `ink`, `muted`. Use them (`bg-card`, `border-line`, `text-muted`) instead of hex values. Keep the look flat and minimal: hairline `border-line` borders, no decorative gradients, glows, or backdrop blur.
- Keep components small and typed with explicit props interfaces. Use local `useState`, not a global state library.
- Never show fake media records or invented statistics. When data is missing, show an empty state.
- Every visible/accessible string must be in both English and Russian through `src/i18n.tsx`; don't hardcode UI copy in components. Language switching happens in the sidebar footer and Settings → Appearance.
- Search state lives in `App` and is passed to the Library page, which filters by title.
- Commit messages should describe only substantive project changes; omit incidental fixes and metadata/docs-only updates.
