# SoloWatching

SoloWatching is a personal media tracker for movies, TV series, and anime. It is **not** a streaming platform: nothing can be watched in the app. It helps you organize what you've watched, are watching, or plan to watch.

**Live app:** https://sandrowait.github.io/solowatching-webapp/ — the repository is public and the site is hosted on GitHub Pages. Because the library lives only in each browser's IndexedDB, every visitor gets a private local library; nothing is shared or uploaded.

Every title is entered by hand through a form: title, category (Movie, TV Series, Anime), status (Planned, Watching, Completed, On Hold, Dropped), and optionally year, episode progress, rating, notes, a favorite flag, and a poster picked from a file on your computer. While adding a title, the form also looks up a poster automatically after you pause typing, using free keyless sources (Shikimori and MyAnimeList via Jikan for anime, TVMaze and Wikipedia for series, Wikipedia for movies, with Wikipedia also as a fallback for anime). The image is downloaded into IndexedDB, and a manually picked or removed poster overrides the automatic lookup. Everything is stored in the browser's IndexedDB, so it stays after closing the browser, and the app asks the browser for persistent storage so your library is not cleared automatically to free up space. The Settings page shows the current protection status and lets you download a JSON backup of your library, including posters, or import a backup to restore it. Nothing is sent to a server, and the app uses no external catalogs or metadata services beyond that poster lookup.

The interface is available in **English** and **Russian**. Switch languages using the prominent toggle at the bottom of the sidebar (or Settings → Appearance → Language); the choice is remembered in this browser. On first visit, the app follows the browser language.

## Tech stack

- **React 19** + **TypeScript**
- **Vite** for dev server and builds
- **Tailwind CSS v4** (via `@tailwindcss/vite`), with theme colors defined in `src/index.css`
- **Lucide** icons (`lucide-react`)

There's no router library, no global state library, and no backend. The library is stored in IndexedDB through a small wrapper (`src/lib/mediaDb.ts`). Automatic poster lookup lives in `src/lib/posterSearch.ts`, backup export/import lives in `src/lib/backup.ts`, and the English/Russian translations with a small React context live in `src/i18n.tsx`. Navigation uses a small History API hook (`src/hooks/useRoute.ts`) with a base-path helper (`src/lib/basePath.ts`) so links work under the GitHub Pages sub-path.

## Getting started

```bash
npm install
npm run dev      # start the dev server at http://localhost:5173/
npm run build    # type-check and build to dist/
npm run preview  # preview the production build at http://localhost:4173/solowatching-webapp/
npm run deploy   # build and publish dist/ to the gh-pages branch
```

## Deployment

The site is published from the `gh-pages` branch at https://sandrowait.github.io/solowatching-webapp/. `vite.config.ts` sets the production base path to `/solowatching-webapp/` (dev stays at `/`), `src/lib/basePath.ts` adds/strips that prefix for links and routes, and every build copies `index.html` to `404.html` plus `.nojekyll` so deep links such as `/library` work on refresh. `npm run deploy` rebuilds and force-pushes a single static-site commit (only the built files) to `gh-pages`.

## Pages

Dashboard, Library, Favorites, Statistics, Settings. Each one has its own URL (`/`, `/library`, `/favorites`, `/statistics`, `/settings`). All titles live on the single Library page, where they can be filtered by category (Movies, TV Series, Anime), status, and title search.

## What's next

- Charts on the Statistics page
