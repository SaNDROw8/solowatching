# PROJECT_CONTEXT.md — fast recall notes for agents

Working memory for SoloWatching after a redesign. Read this together with `AGENTS.md` before making changes.

## 1. What the app is
- SoloWatching: a personal tracker for movies, TV series, and anime. **Not** a streaming/playback app.
- Titles are entered manually through one form and stored only in the browser's IndexedDB (`solowatching` / store `media`). Posters are local image files or automatically looked up in the add dialog through free keyless sources (Shikimori, Wikipedia and MyAnimeList via Jikan for anime; TVMaze and Wikipedia for series; Wikipedia for movies) and stored as `Blob`s on the entry.
- No backend, auth, cloud DB, paid services, API keys, media catalogs, metadata lookups, online search, or other external APIs. The poster lookup is the only external request and is free/keyless; don't add other services unless the user asks.
- The app asks the browser for persistent storage (`navigator.storage.persist()`) on save and in Settings so the library is not cleared automatically.
- The interface supports **English** and **Russian** via a small typed i18n context (`src/i18n.tsx`), with a prominent language toggle in the sidebar footer and in Settings → Appearance. Choice persists in `localStorage` (`solowatching:language`); first visit follows browser language.
- Never show fake records or invented statistics; missing data = empty state.

## 2. Stack and versions
- React 19 (`react`/`react-dom` declared `^19.1.0`, installed 19.3.1), TypeScript `~5.9.2` (installed 5.9.3), Vite `^7.1.5` (installed 7.3.8).
- Tailwind CSS v4 via `@tailwindcss/vite` (`^4.1.13`, installed 4.3.5).
- Icons: `lucide-react` `^0.544.0`.
- No router library, no global state library. `tsconfig.json`: ES2022, bundler resolution, strict, noUnusedLocals/Parameters.
- `vite.config.ts`: react + tailwindcss plugins, `build.target: 'es2022'`.

## 3. Local environment quirks
- Windows + PowerShell. Node/npm are **not** on default PATH in the tool shell:
  - `C:\Program Files\nodejs\node.exe`, `C:\Program Files\nodejs\npm.cmd`
  - Example: `$env:Path = "C:\Program Files\nodejs;$env:Path"; & "C:\Program Files\nodejs\npm.cmd" run dev -- --strictPort`
  - Type-check without npm: `& "C:\Program Files\nodejs\node.exe" ".\node_modules\typescript\bin\tsc" --noEmit`
- Git installed at `C:\Program Files\Git\cmd\git.exe` (not on default PATH; prepend `C:\Program Files\Git\cmd`).
- GitHub CLI at `C:\Program Files\GitHub CLI\gh.exe`; logged in as `SaNDROwait` (keyring, repo scope; account renamed from `SaNNNDRO`). Repo-local git identity: `SaNDROwait` / `107652750+SaNDROwait@users.noreply.github.com` (no global `~/.gitconfig`).
- Dev server is normally running in background at **http://localhost:5173/** (`npm run dev -- --strictPort`). If it is not, start it the same way.
- Quirk: after several rapid file edits Vite sometimes served a stale transformed module until restarted; if browser output looks stale, kill the Vite process listening on 5173 and restart.
- Temp dir for scratch files: `C:\Users\sandro\AppData\Local\Temp\opencode` (e.g. PR body files).
- Browser verification available via the `browser` skill (`tools.browser.*` in code mode; in-app Chromium viewport ~1000px wide, `prefers-reduced-motion: reduce` is active there, so CSS animations report duration `0s`).

## 4. Git / GitHub workflow (IMPORTANT)
- Remote: `origin` = `https://github.com/SaNDROwait/solowatching-webapp.git`.
- **Never push to `main` without explicit user approval.** All work goes through a PR.
- **Branch policy (user request):** do not create a new branch for every small change. Use one working branch (at most two if two significant tasks run in parallel). Routine fixes, docs and follow-ups go into the current branch/PR; open a new PR only for a significant separate change and consolidate PRs instead of stacking many of them.
- PR **#2** (`feature/minimal-ui` → `main`) was merged as `72be5c9`.
- PR **#5** (`feat/poster-lookup` → `main`) was merged as `065ecfb`; it consolidated the former PRs #3 (post-merge cleanup/docs), #4 (persistent storage) and #5 (automatic poster lookup, Wikipedia anime fallback, poster X-remove icon).
- Follow-up commit `add859f` on the same `feat/poster-lookup` branch (PR #6) updates links/identity in `PROJECT_CONTEXT.md` after the GitHub username changed from `SaNNNDRO` to `SaNDROwait`; PR #6 was merged into `main` as `369bac3`.
- PR #7 (backup download and import in Settings, commits `0651223`, `54aecb7` on `feat/poster-lookup`) was merged into `main` as `727f9a7`.
- PR #8 (English/Russian language support with sidebar and Settings language switch, commit `ac1e5b3` on `feat/poster-lookup`) was merged into `main` as `5f53a97`.
- PR #9 (Dashboard redesign) was auto-closed when GitHub renamed the branch; the former `feat/poster-lookup` branch was renamed to `feat/ui` (local tracking updated), the stale `feature/minimal-ui` branch was deleted locally and remotely, and `main`/`origin/main` were synced at `5f53a97`. PR #10 is open from `feat/ui` → `main` with the complete Dashboard redesign and polish (commits `32e59ff`, `76d0b64`). `feat/ui` is the working branch for interface follow-ups; after a merged PR, open a new PR from it for subsequent commits.
- Consolidated history of PR #5 (oldest → newest): `eb4c6e9`, `f923596`, `22cb0a0`, `748d218`, `2540033`, `a3d4a1f`, `8c2ec79`, `4d061c8`.
- Already merged into `main` (kept on stale `feature/minimal-ui` at `22cb0a0`):
  - `ba47038` Minimalist UI, simplified navigation, single Library section
  - `b1265ff` Remove Netlify configuration
- `.gitignore`: `node_modules/`, `dist/`, `.env`, `.env.*`, `*.log`, `.DS_Store`.
- `netlify.toml` is deleted from the working tree; old commits in history still contain it and `3370ca3` "Initial commit via Netlify [skip ci]" (history not rewritten). The Netlify GitHub App integration was removed, so new commits/PRs no longer receive Netlify deploy checks.
- Old merged remote branch `origin/agent-to-solowatching-9890` has been deleted (pruned locally); `origin/feature/minimal-ui` still exists. Deleting branches / rewriting history requires explicit user approval.
- Pushing routine: `git add -A`, commit, `git push` (gh credential helper is configured via `gh auth setup-git`; prepend Git and gh dirs to PATH).

## 5. Commands
- `npm run dev` — Vite dev server.
- `npm run build` — `tsc --noEmit && vite build` (writes `dist/`, remove it after verifying if it did not exist before).
- `npm run preview` — preview production build.

## 6. File map and behavior
### Entry / routing / shell
- `index.html` — root div, static `lang="en"` (updated at runtime by `LanguageProvider`), favicon `/favicon.svg`, `color-scheme: dark`, `theme-color: #0e0e11`.
- `src/main.tsx` — `createRoot` + `StrictMode`, wraps `<App />` in `<LanguageProvider>`, imports `./index.css`.
- `src/i18n.tsx` — typed English/Russian messages (`en`, `ru`, `Messages`), `Language` (`'en' | 'ru'`), `LANGUAGE_OPTIONS` (native labels English/Русский), `LanguageProvider` (state from `localStorage` key `solowatching:language`, fallback browser language `ru*` → `'ru'`), `useI18n()` returning `{ language, setLanguage, m }`. Effect updates `<html lang>` and `meta[name=description]` and persists choice. Includes Russian plural helpers (`ruPlural`, `count`/`noun`) and localized senders for dynamic sentences. `BackupError` codes are mapped here in `m.settings.backup.errors`.
- `src/navigation.ts` — structural single source of truth for pages (no text).
  - `PageId = 'dashboard' | 'library' | 'favorites' | 'statistics' | 'settings'`.
  - `NAV_ITEMS`: Dashboard `/` (LayoutDashboard), Library `/library` (Library), Favorites `/favorites` (Heart), Statistics `/statistics` (ChartColumn), Settings `/settings` (Settings); labels/descriptions come from `m.nav[id]`.
  - `findNavItem(pathname)` strips trailing slashes and falls back to Dashboard; removed old routes `/movies`, `/series`, `/anime` now show Dashboard.
- `src/hooks/useRoute.ts` — minimal History API router tracking `{ pathname, hash }`, listens to `popstate`; `navigate(path)` parses URL, no-ops when path+hash already current, `pushState`, updates state, scrolls to top.
- `src/App.tsx` — main shell.
  - Lazy chunks via `React.lazy`: `Dashboard`, `LibraryPage`, `Favorites`, `Statistics`, `Settings`, `MediaFormDialog` (named exports mapped with `.then(m => ({ default: m.X }))`).
  - State: `search` (Header input) + `deferredSearch = useDeferredValue(search)` used for filtering; `menuOpen`; `form` = `{mode:'closed'} | {mode:'add', type} | {mode:'edit', entry}`; `library = useMediaLibrary()`.
  - `page = useMemo(() => findNavItem(pathname), [pathname])`; sets `document.title` using `m.nav[page.id].label` (`SoloWatching` on dashboard, else `${label} · SoloWatching`), re-runs when `m` changes.
  - Stable callbacks: `openAdd(type = 'movie')`, `openEdit(entry)`, `closeForm`, `openMenu`, `closeMenu`; `content = useMemo(renderPage(...), [...])`.
  - `renderPage` switch: Dashboard gets `entries,onNavigate,onAdd,onOpen`; Library `LibraryPage key={hash}` gets `entries,search,onAdd,onOpen`; Favorites `entries,onOpen`; Statistics `total={entries.length}`; Settings gets `entries,onRestore=library.restore`.
  - Layout: `<Sidebar activeId open onClose onNavigate>`; `<div className="lg:pl-60">`; sticky `Header`; `<main className="mx-auto max-w-7xl px-5 py-6 sm:px-8">`.
  - IDB error banner (`role="alert"`, text `m.common.libraryError`), loading text `m.common.loadingLibrary` while `library.status === 'loading'`, `<Suspense fallback={<Loading label={m.common.loading} />}>` with `<div key={page.id} className="animate-page">{content}</div>` (short fade-in per section change; hash-only changes in Library don't replay page animation).
  - Dialog rendered once outside main in its own `Suspense fallback={null}`, keyed by entry id or `'new'`; props `entry`, `defaultType`, `onSave=library.save`, `onDelete=library.remove`, `onClose=closeForm`.

### Data layer
- `src/media.ts` — types and helpers:
  - `MediaType = 'movie' | 'series' | 'anime'`; `MediaStatus = 'planned' | 'watching' | 'completed' | 'on-hold' | 'dropped'`.
  - `MediaEntry`: `id, type, title, status, year?, episodesWatched?, totalEpisodes?, rating? (1–10), notes?, favorite, poster?: Blob, createdAt, updatedAt`.
  - `MEDIA_TYPES` icons only: Film / Tv / Sparkles; `MEDIA_TYPE_IDS`. Display names live in `m.types` (`Movie/TV Series/Anime`, `Фильм/Сериал/Аниме`).
  - `MEDIA_STATUSES` badge classes only (e.g. `planned: 'bg-sky-400/10 text-sky-300'`, `watching: 'bg-primary/15 text-primary'`, `completed: 'bg-emerald-400/10 text-emerald-300'`, `on-hold: 'bg-amber-400/10 text-amber-300'`, `dropped: 'bg-rose-400/10 text-rose-300'`); `MEDIA_STATUS_IDS`; labels in `m.statuses` (`Planned/Watching/Completed/On Hold/Dropped`, `Запланировано/Смотрю/Завершено/Отложено/Брошено`).
  - `hasEpisodes(type)` true for series/anime; `formatProgress(entry, episodePrefix = 'Ep')` → `"Ep 4 / 12"`, `"Ep 4"`, or undefined (components pass `m.common.episodeShort`, Russian `Эп.`); `byNewest(a,b)` = `b.createdAt - a.createdAt`.
  - `MediaTypeInfo` / `MediaStatusInfo` are internal (not exported).
- `src/lib/mediaDb.ts` — IndexedDB wrapper: DB `solowatching` v1, store `media`, keyPath `id`; cached `dbPromise` (reset on failure to allow retry); `run(mode, action)` resolves on transaction complete; `getAllMedia()`, `putMedia(entry)`, `deleteMedia(id)`, `replaceAllMedia(entries)` (clears and writes all entries in one transaction for backup restore).
- `src/lib/storage.ts` — persistent-storage helpers: `getStoragePersistence()` → `'persistent' | 'best-effort' | 'unsupported'`; `requestPersistentStorage()` calls `navigator.storage.persist()` (safe no-op when unsupported/fails; never blocks saving).
- `src/lib/posterSearch.ts` — free keyless poster lookup used only by the add dialog: providers per category (anime: Shikimori → Wikipedia → Jikan/MyAnimeList; series: TVMaze → Wikipedia; movies: Wikipedia), 600 ms debounce in the dialog, 5 s request timeout, `AbortController` cancellation, downloads the image as a `Blob` (rejects SVG and >10 MB). Wikipedia uses `action=parse` section 0 and takes the first infobox image only when the infobox matches movie/series/anime markers.
- `src/lib/backup.ts` — backup export/import: `createLibraryBackup(entries)` returns `{ app: 'SoloWatching', version: 1, exportedAt, entries }` with each poster converted from `Blob` to a data URL via `FileReader`; `backupFileName()` → `solowatching-backup-YYYY-MM-DD.json`; `downloadLibraryBackup(entries)` triggers a download via a temporary `<a download>` and revokes the object URL afterwards. `parseLibraryBackup(text)` parses/validates the JSON (app, version 1, all required fields, optional year/episodes/rating/notes/poster) and converts poster data URLs back to `Blob`s via base64 `atob`; throws `BackupError` with a stable code (`invalidJson`, `notBackup`, `unsupportedVersion`, `invalidEntry` + 1-based `entry`, `invalidPoster`, `unreadablePoster`) which Settings translates into the active language.
- `src/hooks/useMediaLibrary.ts` — state `entries`, `status: 'loading' | 'ready' | 'error'` (internal type). On mount loads all, sorts `byNewest`, cancellation flag for unmount/StrictMode. `save(entry)` fires `requestPersistentStorage()` without awaiting then awaits `putMedia`, updates state (replace by id or prepend); `remove(id)` awaits `deleteMedia`, filters state; `restore(entries)` awaits `replaceAllMedia` and replaces state sorted `byNewest`. Returns memoized `{ entries, status, save, remove, restore }`.

### Components
- `src/components/layout/Logo.tsx` — memo; accent square (`size-8 rounded-lg bg-primary`) with dark Play icon + wordmark "SoloWatching".
- `src/components/layout/Sidebar.tsx` — memo; module-level `PRIMARY` (all NAV_ITEMS except statistics/settings) and `SECONDARY` (statistics, settings) rendered as flat `<ul>` lists separated by `<hr className="my-3 border-line">`; no group headings. Fixed `w-60` aside (`bg-sidebar border-r border-line`), `-translate-x-full` → `translate-x-0` when open / `lg:translate-x-0`; overlay `bg-black/60` (no blur); Close X button; Escape closes drawer while open; nav uses `AppLink` (`onNavigate` then `onClose`); active = `bg-white/[0.06] font-medium text-ink`, icon `text-primary`; localized nav labels/descriptions from `m.nav[id]`. Footer: muted uppercase `m.language.label` heading, prominent two-segment `LanguageSwitch` (`English` / `Русский`, active `bg-primary text-canvas`, icon `Languages`), then HardDrive icon + `m.common.storedLocally`.
- `src/components/layout/Header.tsx` — memo; sticky top (`z-20 border-b border-line bg-canvas`, opaque, no blur); mobile menu button (`m.common.openNav`/`closeNav`); `h1` page label + description from `m.nav[page.id]` (no breadcrumb); search input (`type="search"`, placeholder `m.common.searchPlaceholder`, sr-only label `m.common.searchLabel`, kbd "Ctrl K"); global keydown Ctrl/⌘+K focuses input.
- `src/components/ui/AppLink.tsx` — `<a href={to}>` wrapper: lets Ctrl/Meta/Shift/Alt/middle click behave natively (new tab), otherwise `preventDefault` + `onNavigate(to)`.
- `src/components/ui/Button.tsx` — variants: `primary` (`bg-primary text-canvas hover:bg-primary/90`), `ghost` (`border border-line text-ink hover:bg-white/[0.05]`), `danger` (`border border-rose-400/20 text-rose-300 hover:bg-rose-400/10`); base `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors`.
- `src/components/ui/Card.tsx` — `rounded-xl border border-line bg-card`.
- `src/components/ui/EmptyState.tsx` — optional `compact`, `action`; flat icon box `rounded-xl border border-line bg-sidebar text-muted`.
- `src/components/ui/SectionCard.tsx` — Card with header (muted icon + title) + optional `aside`, `border-b border-line`.
- `src/components/ui/StatCard.tsx` — memo; compact numerical indicator without borders or progress bars: rounded primary-tinted icon chip + large value and label; subtle purple hover (`bg-primary/[0.06]`, label turns primary, icon chip deepens); `hint` shown as a `title` tooltip; links via `AppLink` when `href` + `onNavigate` are provided, otherwise plain `div`.
- `src/components/ui/LanguageSwitch.tsx` — two-option language toggle shared by Sidebar footer and Settings → Appearance; `role="group"` with `aria-label={m.language.switchLabel}`, buttons `aria-pressed`, options from `LANGUAGE_OPTIONS` (`English` / `Русский`), active `bg-primary text-canvas`, calls `setLanguage`.
- `src/components/ui/FilterTabs.tsx` — generic segmented control over `{ value, label }[]` (`FilterOption<T>`); `role="tablist"` with `aria-label`, buttons `role="tab"`, `aria-selected`; active `bg-card text-ink`, inactive `text-muted hover:text-ink`; container `rounded-lg border border-line bg-sidebar p-1`.
- `src/components/media/Poster.tsx` — memo; creates object URL in effect for `poster` Blob storing `{ blob, url }` state so a revoked URL is never rendered; revokes on cleanup; `<img loading="lazy" decoding="async" draggable={false} alt={m.common.posterAlt(title)}>` with optional `imageClassName` for per-card effects; fallback = category icon on `bg-sidebar`.
- `src/components/media/StatusBadge.tsx` — flat rounded-md colored label from `MEDIA_STATUSES[status].badge` with text `m.statuses[status]`.
- `src/components/media/MediaCard.tsx` — memo; poster `aspect-[2/3] w-full border-b border-line` (image does a subtle `brightness-105` transition on hover via `Poster.imageClassName`); favorite heart badge top-right (`bg-canvas/80 text-primary`); episode progress 2px line at poster bottom (`bg-primary`); body: title line-clamp-2 with `min-h-10` (keeps meta rows aligned across a row), meta `m.types[type] · year · progress` (`formatProgress(entry, m.common.episodeShort)`), bottom row StatusBadge + rating (`Star` amber + `8 / 10`); button with `aria-label={m.common.editAria(title)}`, `onOpen(entry)`; `h-full` equal-height cards with `group relative transition-[translate,border-color,box-shadow] duration-300 ease-out`, purple hover/focus (`hover:-translate-y-1`, `hover:border-primary/60`, soft purple glow `hover:shadow-[0_14px_34px_-12px_rgba(157,155,245,0.5)]`, title turns `text-primary`; translate lift disabled under `motion-reduce`).
- `src/components/media/MediaListItem.tsx` — memo; borderless compact row (compact library/search style): small poster `h-14 w-10 rounded-md border border-line`, title, localized meta/progress, StatusBadge; hover `bg-white/[0.04]` with rounded-lg row; `aria-label={m.common.editAria(title)}`. No longer used by the Dashboard (Favorites now use `MediaCard`).
- `src/components/media/MediaFormDialog.tsx` — native `<dialog>` with `showModal()` on mount; all labels/placeholders/hints/errors/confirmations from `m.form`/`m.common`/`m.types`/`m.statuses`; `Draft` string-state form; fields: poster picker/preview (image/*, max 10 MB), Title (required, maxLength 200, autoFocus), Category select, Status select, Year (optional whole 1870..currentYear+10), Rating select (1–10 / Not rated), Episodes watched & Total episodes (only when `hasEpisodes`, whole numbers, watched ≤ total), Notes (max 2000), Mark as favorite checkbox. In add mode it debounces the title/category and runs automatic poster lookup (`posterSearch.ts`), showing localized status under the poster; manual poster choice or removal disables auto-lookup for that dialog. When a poster exists the remove control is an X icon on the poster's top-right corner (shown on hover/focus on desktop, always visible on narrow screens); no text "Remove poster" button. On submit builds `MediaEntry` (`crypto.randomUUID()` for new, keeps `createdAt` on edit, `updatedAt = Date.now()`), `onSave` then `onClose`; error handling with `busy` flag; delete calls `window.confirm(m.form.deleteConfirm(entry.title))` then `onDelete(entry.id)`; footer Cancel / Add to library or Save changes / Remove title.

### Pages
- `src/pages/Dashboard.tsx` — minimal Dashboard; single-pass `useMemo` over newest-first entries computes stats + watching list (first 6 watching) + favorites (first 5) + recent (first 5); all copy from `m.dashboard`/`m.common`; root spacing `space-y-10` (40px between the welcome header and the poster grid).
  - Simple header (no welcome card): `m.dashboard.welcomeTitle` ("Welcome back") + dynamic `m.dashboard.welcomeText(empty)` + compact primary `Add title` button.
  - **Recently added** is the main focus: borderless section with accented heading (short purple bar) + `View all` (`/library`), 5 poster `MediaCard`s in a large responsive grid `POSTER_GRID = 'grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5 xl:grid-cols-5'` (one full row of 5 on `xl+`), or `EmptyState` when the library is empty.
  - **Continue watching** renders only when at least one entry has status `watching`; heading + `View all` (`/library#watching`), compact `ContinueCard` (local component: poster thumb with episode progress bar/percentage, title, type/year, progress or localized status; purple hover border/title/row tint) in `grid-cols-1 gap-3 md:grid-cols-3 md:gap-4`.
  - **Favorites** uses the same `POSTER_GRID` and `MediaCard` layout as Recently added for up to 5 favorites, or a compact `EmptyState`.
  - **Statistics at the bottom**: section separated only by a top hairline (`border-t border-line`), heading `m.dashboard.statsTitle`, four compact numerical `StatCard`s (Total → `/library`, Completed → `/library#completed`, Watching → `/library#watching`, Planned → `/library#planned`) in `grid-cols-2 gap-1 md:grid-cols-4 md:gap-2`; no progress bars, boxed containers, or decorative borders.
- `src/pages/LibraryPage.tsx` — single Library section with all titles.
  - Filters use IDs: `TypeFilter = 'all' | MediaType`, `StatusFilter = 'all' | MediaStatus`; options built from `MEDIA_TYPE_IDS`/`MEDIA_STATUS_IDS` with `{ value, label }` (`m.library.typeLabels`, `m.statuses`) and `'all'` → `m.common.all`; count via `m.common.noun(noun, visible.length)` (Russian plural forms).
  - State: `typeFilter` (default `'all'`), `statusFilter` initialized via `initialStatusFilter()` from `window.location.hash` matched against `MEDIA_STATUS_IDS` (`#watching`, `#completed`, etc.; unknown → `'all'`).
  - Filtering: `inSection` (by type) and `visible` (status + case-insensitive title search) via `useMemo`.
  - UI: row 1 = category FilterTabs + count (`N titles`/`N movies` etc.) + `Add title` button; row 2 = status FilterTabs. Manual filter change calls `clearHash()` (`history.replaceState` to pathname without hash) then sets state. Grid `grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6` of `MediaCard`; otherwise `Card` with `EmptyState` variants (search miss via `m.library.searchEmpty/searchNoMatch(noun, status?)`, empty section for chosen category, empty status filter); uses `Library` and `SearchX` icons.
- `src/pages/Favorites.tsx` — memoized filter of `favorite` entries → same grid of `MediaCard` or `EmptyState` in Card (`m.favorites.*`).
- `src/pages/Statistics.tsx` — info banner `m.statistics.summary(total === 0)`; 4 placeholder `SectionCard`s with compact `EmptyState` (`m.statistics.noData` + panel text from `m.statistics.panels.*`): Watch activity, By media type, Time spent, Milestones. Explicitly says charts are not available yet — no invented numbers.
- `src/pages/Settings.tsx` — takes `entries: MediaEntry[]` and `onRestore`; data-driven groups with `SettingRow`/`SettingGroup` components, all strings from `m.settings`: Appearance (`Language` row with `LanguageSwitch`, Theme: Dark, Accent color: Indigo), Data & storage (Storage location: This browser; Persistent storage status/labels from `m.settings.persistentStorage.states[persistence]` and declined hint `m.settings.persistentStorage.declined`, with a `Protect library` button calling `requestPersistentStorage()`; Backup row shows localized count/Empty, `Download backup` button calling `downloadLibraryBackup()` — disabled while empty — and `Import backup` button opening a hidden `.json` file input; import validates with `parseLibraryBackup()`, rejects empty/invalid backups translating `BackupError.code` through `m.settings.backup.errors`, asks `window.confirm(m.settings.backup.confirmReplace(...))` before replacing a non-empty library, then calls `onRestore()`; success/error feedback uses `role="status"`/`role="alert"`), About (Version: 0.1.0, Account: Not required).

## 7. Styling system
- All theme tokens in `src/index.css` `@theme`:
  - `--color-canvas: #0e0e11`, `--color-sidebar: #121216`, `--color-card: #17171c`, `--color-line: #26262e`, `--color-primary: #9d9bf5`, `--color-ink: #f2f2f5`, `--color-muted: #9898a3`.
  - `--font-sans` / `--font-display`: Segoe UI Variable → Segoe UI → Inter → system fallbacks.
  - `--animate-page: page-enter 180ms ease-out` with `@keyframes page-enter` (opacity 0→1, translateY 4px→0).
- Base layer: dark color-scheme, body `bg-canvas font-sans text-ink antialiased`, selection `color-mix(primary 40%)`, `:focus-visible` 2px primary outline, thin scrollbar colored `--color-line`.
- `@media (prefers-reduced-motion: reduce)` zeroes animation/transition durations globally.
- Design rules: flat minimalist dark UI; use tokens (not hex) and `border-line` hairlines; no gradients, blur/backdrop-filter, or decorative shadows in general; hover = border/color/background-tint change with subtle purple accents. Poster `MediaCard`s have a deliberate subtle lift and soft purple glow on hover (explicit user request) with smooth transitions.
- Responsive: sidebar fixed on `lg+`, off-canvas drawer with overlay/hamburger/X/Escape below `lg`; grids scale up to 6 columns; Dashboard poster grids scale 2→3→4→5 columns with consistent 2:3 posters and 5 cards visible per section.

## 8. Performance measures already in place
- Route-level code splitting: pages + MediaFormDialog are separate Vite chunks (initial bundle ~76 KB gzip, mostly React).
- Memoized components (`Sidebar`, `Header`, `Logo`, `Poster`, `StatCard`, `MediaCard`, `MediaListItem`), `useCallback`/`useMemo` in App/pages, deferred search (`useDeferredValue`), memoized filters, single-pass dashboard aggregation.
- Lazy poster images (`loading="lazy"`, `decoding="async"`), correct object URL cleanup.
- No `backdrop-filter` or large blur filters; page animation uses only opacity/transform; opaque sticky header.
- `build.target: 'es2022'`; components stay small and flat with token-based Tailwind classes.

## 9. Verification done
- `tsc --noEmit` passes (exit 0).
- `vite build` succeeds with per-page chunks.
- Browser checks (dev server): Dashboard, Library category/status filters and counts, `/library#watching` deep link, tab click clears hash, Favorites, Statistics, Settings, Add dialog open/close — no console errors.
- Backup checks (Settings): empty library disables Download; download with a seeded title/poster produces valid JSON with embedded data URL; backup import restores all fields and poster Blob into IndexedDB; invalid JSON, wrong app, empty backup rejected with readable errors; cancelling the replace confirmation leaves the library untouched; confirming replaces the library; imported library persists after reload. Test records removed afterwards.
- Language checks (browser): Russian/English toggles in the Sidebar footer (mobile drawer + desktop) and Settings → Appearance update all pages, nav, dialogs, empty states, validation/confirm messages, `document.title`, `<html lang>` and meta description; choice stored in `localStorage['solowatching:language']` and restored on reload; all backup errors, import confirm/success and title delete confirm checked in Russian; test entries removed, IndexedDB empty.
- Dashboard redesign checks (browser): empty library shows header, Recent/Favorites empty states and zero stats (no Continue watching); seeded 8 entries across statuses/favorites/posters render 5 poster cards in both Recently added and Favorites with exact 2:3 posters (0.667 ratio), equal card heights and aligned title/meta rows, compact Continue watching cards with progress %, and bottom numerical stats with icon chips, labels and tooltips (Total 8, Completed 2, Watching 3, Planned 1; no progress bars). At the ~1000px browser viewport the grid is 3 columns (cards ~300px, 16px gap, welcome-to-grid gap 40px); inside a 1440px-wide test iframe it is 5 columns (~209px cards, 20px gap, grid edges aligned to the main content width) with no horizontal overflow. Hovering a poster card changes its border to purple, shows the purple glow shadow, brightens the poster image and turns the title purple; translate lift is disabled by `motion-reduce` (the in-app browser runs with reduced motion, so transitions report 0s there). Completed stat link navigates to `/library#completed` with the Completed filter selected. Continue watching disappears when no entry has Watching status. Add title dialog opens from header. English/Russian copy, no console errors. Test entries cleared and language restored to Russian; IndexedDB empty.
- The test browser's IndexedDB has no user media entries (empty library state).

## 10. History / cleanup state and pending decisions
- Redesign done on `feature/minimal-ui`, merged into `main` as `72be5c9` via PR #2.
- Former PRs #3 (cleanup/docs), #4 (persistent storage) and #5 (poster lookup, Wikipedia anime fallback, poster X-remove icon) were consolidated into PR #5 on `feat/poster-lookup`, which was merged into `main` as `065ecfb`; separate branches for #3/#4 were removed. The GitHub owner was renamed `SaNNNDRO` → `SaNDROwait`; docs/links were updated in follow-up commit `add859f`.
- Dashboard redesigned in the Minimal Dashboard style on `feat/ui` (formerly `feat/poster-lookup`), returned in PR #10 (welcome header, poster-grid Recently added, conditional Continue watching, bottom numerical statistics), then polished on the same branch: larger poster grids with wider gaps, Favorites switched to the same `MediaCard` poster layout, statistics simplified to compact numerical indicators without progress bars, subtle purple hover effects/accents, improved spacing. Follow-up poster-layout polish: 5 cards per row on wide screens (2→3→4→5 responsive columns), 5 visible cards per section, consistent 2:3 posters, tighter welcome-to-grid spacing (40px), equal-height aligned cards, subtle lift + purple glow + image brightness transitions on card hover.
- Removed: `netlify.toml` (and AGENTS mention), `CLAUDE.local.md`, unused `--color-secondary` token, unused exports.
- Docs updated: `README.md`, `AGENTS.md`, `PROJECT_CONTEXT.md` (poster lookup, persistent storage, tokens, flat minimal rules, layout, single Library section, AppLink).
- Optional items awaiting explicit user approval: rewrite git history to purge Netlify commits (requires force-push to `main`), refine placeholder Statistics stubs, add real Statistics functionality.
