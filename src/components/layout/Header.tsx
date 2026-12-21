import { Menu, Search } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { NavItem } from '../../navigation'

interface HeaderProps {
  page: NavItem
  search: string
  onSearchChange: (value: string) => void
  onOpenMenu: () => void
}

export function Header({ page, search, onSearchChange, onOpenMenu }: HeaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  // Ctrl/⌘ + K focuses search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <header className="sticky top-0 z-20 border-b border-white/[0.04] bg-canvas/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-5 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            className="mt-1 grid size-9 shrink-0 place-items-center rounded-lg border border-white/[0.06] bg-sidebar text-muted hover:text-ink lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="size-4" />
          </button>
          <div>
            <p className="text-xs font-medium tracking-wide text-muted">
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text font-semibold text-transparent">SoloWatching</span>
              <span className="mx-1.5 text-muted/50">/</span>
              {page.label}
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">{page.label}</h1>
            <p className="mt-0.5 text-sm text-muted">{page.description}</p>
          </div>
        </div>

        <label className="group relative block w-full md:w-80">
          <span className="sr-only">Search your library</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted transition-colors group-focus-within:text-primary" />
          <input
            ref={inputRef}
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search titles…"
            className="h-10 w-full rounded-xl border border-white/[0.07] bg-sidebar pl-10 pr-14 text-sm text-ink placeholder:text-muted/70 transition focus:border-primary/50 focus:bg-card focus:outline-none focus:ring-4 focus:ring-primary/10"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 font-sans text-[10px] text-muted sm:block">
            Ctrl K
          </kbd>
        </label>
      </div>
    </header>
  )
}
