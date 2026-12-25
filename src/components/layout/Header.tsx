import { Menu, Search } from 'lucide-react'
import { memo, useEffect, useRef } from 'react'
import { useI18n } from '../../i18n'
import type { NavItem } from '../../navigation'

interface HeaderProps {
  page: NavItem
  search: string
  onSearchChange: (value: string) => void
  onOpenMenu: () => void
}

export const Header = memo(function Header({ page, search, onSearchChange, onOpenMenu }: HeaderProps) {
  const { m } = useI18n()
  const inputRef = useRef<HTMLInputElement>(null)
  const nav = m.nav[page.id]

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
    <header className="sticky top-0 z-20 border-b border-line bg-canvas">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-4 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-card text-muted transition-[color,background-color,border-color,scale] duration-200 ease-smooth hover:border-primary/40 hover:bg-white/[0.03] hover:text-ink active:scale-95 motion-reduce:active:scale-100 lg:hidden"
            aria-label={m.header.openNavigation}
          >
            <Menu className="size-4" />
          </button>
          <div>
            <h1 className="font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">{nav.label}</h1>
            <p className="mt-0.5 text-sm text-muted">{nav.description}</p>
          </div>
        </div>

        <label className="group relative block w-full md:w-72">
          <span className="sr-only">{m.header.searchLabel}</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted transition-colors duration-200 ease-smooth group-focus-within:text-primary"
            aria-hidden
          />
          <input
            ref={inputRef}
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={m.header.searchPlaceholder}
            className="h-9 w-full rounded-lg border border-line bg-card pl-9 pr-16 text-sm text-ink transition-[border-color,box-shadow,background-color] duration-200 ease-smooth placeholder:text-muted/70 hover:border-white/15 focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-line px-1.5 py-0.5 font-sans text-[10px] text-muted transition-colors duration-200 ease-smooth group-focus-within:border-primary/30 sm:block">
            Ctrl K
          </kbd>
        </label>
      </div>
    </header>
  )
})
