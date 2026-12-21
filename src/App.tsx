import { useEffect, useState } from 'react'
import { Header } from './components/layout/Header'
import { Sidebar } from './components/layout/Sidebar'
import { useRoute } from './hooks/useRoute'
import { findNavItem, type NavItem } from './navigation'
import { Dashboard } from './pages/Dashboard'
import { Favorites } from './pages/Favorites'
import { LibraryPage } from './pages/LibraryPage'
import { Settings } from './pages/Settings'
import { Statistics } from './pages/Statistics'

const LIBRARY_NOUNS = { library: 'titles', movies: 'movies', series: 'series', anime: 'anime' } as const

function renderPage(page: NavItem, search: string, navigate: (path: string) => void) {
  const id = page.id
  switch (id) {
    case 'dashboard':
      return <Dashboard onNavigate={navigate} />
    case 'library':
    case 'movies':
    case 'series':
    case 'anime':
      // key resets the status filter when switching between library sections
      return <LibraryPage key={id} icon={page.icon} noun={LIBRARY_NOUNS[id]} search={search} />
    case 'favorites':
      return <Favorites />
    case 'statistics':
      return <Statistics />
    case 'settings':
      return <Settings />
  }
}

export default function App() {
  const { pathname, navigate } = useRoute()
  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const page = findNavItem(pathname)

  useEffect(() => {
    document.title = page.id === 'dashboard' ? 'SoloWatching' : `${page.label} · SoloWatching`
  }, [page])

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar activeId={page.id} open={menuOpen} onClose={() => setMenuOpen(false)} onNavigate={navigate} />
      <div className="lg:pl-64">
        <Header page={page} search={search} onSearchChange={setSearch} onOpenMenu={() => setMenuOpen(true)} />
        <main className="mx-auto max-w-7xl px-5 py-6 sm:px-8 sm:py-8">{renderPage(page, search, navigate)}</main>
      </div>
    </div>
  )
}
