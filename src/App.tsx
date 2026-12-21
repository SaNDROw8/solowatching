import { useEffect, useState } from 'react'
import { Header } from './components/layout/Header'
import { Sidebar } from './components/layout/Sidebar'
import { MediaFormDialog } from './components/media/MediaFormDialog'
import { useMediaLibrary } from './hooks/useMediaLibrary'
import { useRoute } from './hooks/useRoute'
import type { MediaEntry, MediaType } from './media'
import { findNavItem, type NavItem } from './navigation'
import { Dashboard } from './pages/Dashboard'
import { Favorites } from './pages/Favorites'
import { LibraryPage } from './pages/LibraryPage'
import { Settings } from './pages/Settings'
import { Statistics } from './pages/Statistics'

interface LibrarySection {
  noun: string
  addLabel: string
  type?: MediaType
}

const LIBRARY_SECTIONS: Record<'library' | 'movies' | 'series' | 'anime', LibrarySection> = {
  library: { noun: 'titles', addLabel: 'Add title' },
  movies: { noun: 'movies', addLabel: 'Add movie', type: 'movie' },
  series: { noun: 'series', addLabel: 'Add series', type: 'series' },
  anime: { noun: 'anime', addLabel: 'Add anime', type: 'anime' },
}

/** The form is either closed, adding a new title, or editing an existing one. */
type FormState = { mode: 'closed' } | { mode: 'add'; type: MediaType } | { mode: 'edit'; entry: MediaEntry }

interface PageContext {
  entries: MediaEntry[]
  search: string
  navigate: (path: string) => void
  openAdd: (type?: MediaType) => void
  openEdit: (entry: MediaEntry) => void
}

function renderPage(page: NavItem, { entries, search, navigate, openAdd, openEdit }: PageContext) {
  const id = page.id
  switch (id) {
    case 'dashboard':
      return <Dashboard entries={entries} onNavigate={navigate} onAdd={() => openAdd()} onOpen={openEdit} />
    case 'library':
    case 'movies':
    case 'series':
    case 'anime': {
      const section = LIBRARY_SECTIONS[id]
      // key resets the status filter when switching between library sections
      return (
        <LibraryPage
          key={id}
          icon={page.icon}
          {...section}
          entries={entries}
          search={search}
          onAdd={() => openAdd(section.type)}
          onOpen={openEdit}
        />
      )
    }
    case 'favorites':
      return <Favorites entries={entries} onOpen={openEdit} />
    case 'statistics':
      return <Statistics total={entries.length} />
    case 'settings':
      return <Settings />
  }
}

export default function App() {
  const { pathname, navigate } = useRoute()
  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [form, setForm] = useState<FormState>({ mode: 'closed' })
  const library = useMediaLibrary()
  const page = findNavItem(pathname)

  useEffect(() => {
    document.title = page.id === 'dashboard' ? 'SoloWatching' : `${page.label} · SoloWatching`
  }, [page])

  const context: PageContext = {
    entries: library.entries,
    search,
    navigate,
    openAdd: (type = 'movie') => setForm({ mode: 'add', type }),
    openEdit: (entry) => setForm({ mode: 'edit', entry }),
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar activeId={page.id} open={menuOpen} onClose={() => setMenuOpen(false)} onNavigate={navigate} />
      <div className="lg:pl-64">
        <Header page={page} search={search} onSearchChange={setSearch} onOpenMenu={() => setMenuOpen(true)} />
        <main className="mx-auto max-w-7xl px-5 py-6 sm:px-8 sm:py-8">
          {library.status === 'error' && (
            <p role="alert" className="mb-6 rounded-xl border border-rose-400/25 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
              Your library couldn't be opened in this browser. SoloWatching stores titles in the browser's local
              database (IndexedDB), which may be turned off — for example in some private browsing modes.
            </p>
          )}
          {library.status === 'loading' ? (
            <p className="py-14 text-center text-sm text-muted" aria-live="polite">
              Loading your library…
            </p>
          ) : (
            renderPage(page, context)
          )}
        </main>
      </div>

      {form.mode !== 'closed' && (
        <MediaFormDialog
          key={form.mode === 'edit' ? form.entry.id : 'new'}
          entry={form.mode === 'edit' ? form.entry : undefined}
          defaultType={form.mode === 'add' ? form.type : 'movie'}
          onSave={library.save}
          onDelete={library.remove}
          onClose={() => setForm({ mode: 'closed' })}
        />
      )}
    </div>
  )
}
