import { lazy, Suspense, useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Header } from './components/layout/Header'
import { Sidebar } from './components/layout/Sidebar'
import { Snowfall } from './components/layout/Snowfall'
import { useMediaLibrary } from './hooks/useMediaLibrary'
import { useRoute } from './hooks/useRoute'
import { useI18n } from './i18n'
import type { MediaEntry, MediaType } from './media'
import { findNavItem, type NavItem } from './navigation'

// Pages and the form dialog are split into separate chunks and loaded on demand
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })))
const LibraryPage = lazy(() => import('./pages/LibraryPage').then((m) => ({ default: m.LibraryPage })))
const Favorites = lazy(() => import('./pages/Favorites').then((m) => ({ default: m.Favorites })))
const Reading = lazy(() => import('./pages/Reading').then((m) => ({ default: m.Reading })))
const Statistics = lazy(() => import('./pages/Statistics').then((m) => ({ default: m.Statistics })))
const Settings = lazy(() => import('./pages/Settings').then((m) => ({ default: m.Settings })))
const MediaFormDialog = lazy(() =>
  import('./components/media/MediaFormDialog').then((m) => ({ default: m.MediaFormDialog })),
)

/** The form is either closed, adding a new title, or editing an existing one. */
type FormState = { mode: 'closed' } | { mode: 'add'; type: MediaType } | { mode: 'edit'; entry: MediaEntry }

interface PageContext {
  entries: MediaEntry[]
  search: string
  hash: string
  navigate: (path: string) => void
  openAdd: (type?: MediaType) => void
  openEdit: (entry: MediaEntry) => void
  restore: (entries: MediaEntry[]) => Promise<void>
  clear: () => Promise<void>
  saveMany: (entries: MediaEntry[]) => Promise<void>
}

function renderPage(
  page: NavItem,
  { entries, search, hash, navigate, openAdd, openEdit, restore, clear, saveMany }: PageContext,
) {
  switch (page.id) {
    case 'dashboard':
      return <Dashboard entries={entries} onNavigate={navigate} onAdd={() => openAdd()} onOpen={openEdit} />
    case 'library':
      // key resets the filters when a link targets a specific one, e.g. "/library#watching"
      return (
        <LibraryPage
          key={hash}
          entries={entries}
          search={search}
          onAdd={() => openAdd()}
          onOpen={openEdit}
        />
      )
    case 'favorites':
      return <Favorites entries={entries} onOpen={openEdit} />
    case 'reading':
      return <Reading />
    case 'statistics':
      return <Statistics />
    case 'settings':
      return <Settings entries={entries} onRestore={restore} onClear={clear} onSaveMany={saveMany} />
  }
}

function Loading({ label }: { label: string }) {
  return (
    <p className="py-14 text-center text-sm text-muted" aria-live="polite">
      {label}
    </p>
  )
}

export default function App() {
  const { pathname, hash, navigate } = useRoute()
  const { m } = useI18n()
  const [search, setSearch] = useState('')
  // Filtering runs on the deferred value so typing in the search box stays responsive
  const deferredSearch = useDeferredValue(search)
  const [menuOpen, setMenuOpen] = useState(false)
  const [form, setForm] = useState<FormState>({ mode: 'closed' })
  const library = useMediaLibrary()
  const page = useMemo(() => findNavItem(pathname), [pathname])

  useEffect(() => {
    document.title = page.id === 'dashboard' ? 'SoloWatching' : `${m.nav[page.id].label} · SoloWatching`
  }, [page, m])

  const openAdd = useCallback((type: MediaType = 'movie') => setForm({ mode: 'add', type }), [])
  const openEdit = useCallback((entry: MediaEntry) => setForm({ mode: 'edit', entry }), [])
  const closeForm = useCallback(() => setForm({ mode: 'closed' }), [])
  const openMenu = useCallback(() => setMenuOpen(true), [])
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  const content = useMemo(
    () =>
      renderPage(page, {
        entries: library.entries,
        search: deferredSearch,
        hash,
        navigate,
        openAdd,
        openEdit,
        restore: library.restore,
        clear: library.clear,
        saveMany: library.saveMany,
      }),
    [page, library.entries, library.restore, library.clear, library.saveMany, deferredSearch, hash, navigate, openAdd, openEdit],
  )

  return (
    <div className="min-h-screen bg-canvas">
      <Snowfall />
      <Sidebar activeId={page.id} open={menuOpen} onClose={closeMenu} onNavigate={navigate} />
      <div className="lg:pl-60">
        <Header page={page} search={search} onSearchChange={setSearch} onOpenMenu={openMenu} />
        <main className="mx-auto max-w-7xl px-5 py-6 sm:px-8">
          {library.status === 'error' && (
            <p role="alert" className="mb-6 rounded-lg border border-rose-400/25 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
              {m.common.libraryError}
            </p>
          )}
          {library.status === 'loading' ? (
            <Loading label={m.common.loadingLibrary} />
          ) : (
            <Suspense fallback={<Loading label={m.common.loading} />}>
              {/* keyed by page so each section change plays a short fade-in */}
              <div key={page.id} className="animate-page">
                {content}
              </div>
            </Suspense>
          )}
        </main>
      </div>

      {form.mode !== 'closed' && (
        <Suspense fallback={null}>
          <MediaFormDialog
            key={form.mode === 'edit' ? form.entry.id : 'new'}
            entry={form.mode === 'edit' ? form.entry : undefined}
            defaultType={form.mode === 'add' ? form.type : 'movie'}
            onSave={library.save}
            onDelete={library.remove}
            onClose={closeForm}
          />
        </Suspense>
      )}
    </div>
  )
}
