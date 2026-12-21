# SoloWatching

SoloWatching is a personal media tracker for movies, TV series, and anime. This is the initial foundation: the full application shell and visual interface, with an empty library and clear empty states. No data is stored yet.

## Tech stack

- **React 19** + **TypeScript**
- **Vite** for dev server and builds
- **Tailwind CSS v4** (via `@tailwindcss/vite`), with theme colors defined in `src/index.css`
- **Lucide** icons (`lucide-react`)

There's no router library, no global state library, and no backend. Navigation uses a small History API hook (`src/hooks/useRoute.ts`).

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check and build to dist/
npm run preview  # preview the production build
```

## Pages

Dashboard, My Library, Movies, TV Series, Anime, Favorites, Statistics, Settings. Each one has its own URL (`/`, `/library`, `/movies`, `/series`, `/anime`, `/favorites`, `/statistics`, `/settings`).

## What's next

- Save the library in the browser (localStorage / IndexedDB)
- Add, edit, and remove titles, with status and progress
- Real counts on the dashboard, search, and filters
- Charts on the Statistics page
- Import/export backups
