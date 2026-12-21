# AGENTS.md — SoloWatching

## What this is
A client-only React + TypeScript + Vite + Tailwind v4 app for tracking movies, TV series, and anime. The current stage has **UI only**: the library is empty and every page shows an empty state. User data will later be stored **locally in the browser**. Don't add auth, a backend, cloud databases, paid services, or external APIs unless the user asks for them.

## Layout
- `src/navigation.ts`: the single source of truth for pages (`PageId`, label, path, icon, description). To add a page, add it here and add a case in `renderPage` in `src/App.tsx`.
- `src/hooks/useRoute.ts`: a minimal History API router (`pathname`, `navigate`). Unknown paths fall back to the Dashboard. `netlify.toml` has the SPA rewrite.
- `src/components/layout/`: `Sidebar` (fixed on `lg+`, a drawer on smaller screens), `Header` (breadcrumb, page heading, search with Ctrl/⌘+K), `Logo`.
- `src/components/ui/`: small reusable primitives (`Card`, `Button`, `EmptyState`, `SectionCard`, `StatCard`, `FilterTabs`).
- `src/pages/`: one file per page. `LibraryPage` is shared by My Library, Movies, TV Series, and Anime.

## Conventions
- Theme tokens live in `src/index.css` under `@theme`: `canvas`, `sidebar`, `card`, `primary`, `secondary`, `ink`, `muted`. Use them (`bg-card`, `text-muted`) instead of hex values.
- Keep components small and typed with explicit props interfaces. Use local `useState`, not a global state library.
- Never show fake media records or invented statistics. When data is missing, show an empty state.
- Search state lives in `App` and is passed to the library pages. It's ready to filter real data once storage exists.
