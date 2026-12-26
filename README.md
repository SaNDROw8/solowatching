# SoloWatching

**SoloWatching** is a private, client-only tracker for movies, TV series, and anime. It is **not** a streaming service — it keeps your watchlist, progress, ratings, and notes in one place.

[**Open the live app →**](https://sandrowait.github.io/solowatching-webapp/)

## Key features

- **All-in-one tracker** — movies, TV series, and anime with statuses (Planned, Watching, Completed, On Hold, Dropped), year, episode progress, 1–10 rating, notes, favorites, and posters.
- **Automatic poster lookup** — finds posters while you type using free keyless sources (Shikimori, MyAnimeList via Jikan, TVMaze, Wikipedia); you can also upload a local image or remove it.
- **Dashboard & progress** — recently added titles, continue-watching cards with episode progress, favorites, and quick library stats.
- **Library tools** — filter by category and status, search by title, and use deep links such as `/library#watching`.
- **Private & local-first** — everything is stored in the browser's IndexedDB with persistent storage; no account, backend, or cloud, and nothing is uploaded.
- **Backup & restore** — download the whole library, including posters, as a JSON backup and import it later.
- **English & Russian** — switch languages in the sidebar or Settings; the app remembers your choice.
- **Fast, polished UI** — responsive poster-first dark theme, smooth motion, and reduced-motion support.

## Pages

Dashboard (`/`), Library (`/library`), Favorites (`/favorites`), Statistics (`/statistics`), and Settings (`/settings`).

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · Lucide icons. Client-only: no backend, router library, or global state library.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173/
npm run build    # type-check and build to dist/
npm run preview  # preview the production build
npm run deploy   # publish dist/ to the gh-pages branch
```

## Deployment

The live site is hosted on GitHub Pages at **https://sandrowait.github.io/solowatching-webapp/**, published from the `gh-pages` branch. Production builds use the `/solowatching-webapp/` base path and include a `404.html` fallback, so deep links work on refresh. See `PROJECT_CONTEXT.md` for architecture and deployment notes.
