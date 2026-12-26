import { HardDrive, Languages, X } from 'lucide-react'
import { memo, useEffect } from 'react'
import { useI18n } from '../../i18n'
import { NAV_ITEMS, type NavItem, type PageId } from '../../navigation'
import { AppLink } from '../ui/AppLink'
import { LanguageSwitch } from '../ui/LanguageSwitch'
import { Logo } from './Logo'

interface SidebarProps {
  activeId: PageId
  open: boolean
  onClose: () => void
  onNavigate: (path: string) => void
}

// One flat list: browsing sections first, then Statistics and Settings
const PRIMARY: NavItem[] = NAV_ITEMS.filter((i) => i.id !== 'statistics' && i.id !== 'settings')
const SECONDARY: NavItem[] = NAV_ITEMS.filter((i) => i.id === 'statistics' || i.id === 'settings')

export const Sidebar = memo(function Sidebar({ activeId, open, onClose, onNavigate }: SidebarProps) {
  const { m } = useI18n()

  // Escape closes the mobile drawer
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const renderItem = ({ id, path, icon: Icon }: NavItem) => {
    const active = id === activeId
    return (
      <li key={id}>
        <AppLink
          to={path}
          onNavigate={(to) => {
            onNavigate(to)
            onClose()
          }}
          aria-current={active ? 'page' : undefined}
          className={`group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-[color,background-color,translate,scale] duration-200 ease-smooth active:scale-[0.98] motion-reduce:active:scale-100 ${
            active
              ? 'bg-white/[0.06] font-medium text-ink'
              : 'text-muted hover:translate-x-0.5 hover:bg-white/[0.04] hover:text-ink motion-reduce:hover:translate-x-0'
          }`}
        >
          <Icon
            className={`size-[18px] shrink-0 transition-[color,scale] duration-200 ease-smooth group-hover:scale-110 motion-reduce:group-hover:scale-100 ${
              active ? 'text-primary' : 'text-muted'
            }`}
            strokeWidth={1.8}
            aria-hidden
          />
          {m.nav[id].label}
        </AppLink>
      </li>
    )
  }

  return (
    <>
      {/* Mobile overlay */}
      <div
        onClick={onClose}
        aria-hidden
        className={`fixed inset-0 z-30 bg-black/60 transition-opacity duration-200 ease-smooth lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-line bg-sidebar transition-transform duration-200 ease-smooth motion-reduce:transition-none lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-14 items-center justify-between px-4">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            className="grid size-8 place-items-center rounded-lg text-muted transition-[color,background-color,scale] duration-200 ease-smooth hover:bg-white/[0.06] hover:text-ink active:scale-95 motion-reduce:active:scale-100 lg:hidden"
            aria-label={m.sidebar.closeNavigation}
          >
            <X className="size-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label={m.sidebar.mainNavigation}>
          <ul className="space-y-0.5">{PRIMARY.map(renderItem)}</ul>
          <hr className="my-3 border-line" />
          <ul className="space-y-0.5">{SECONDARY.map(renderItem)}</ul>
        </nav>

        <div className="space-y-2.5 border-t border-line px-4 py-3">
          <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted">
            <Languages className="size-3.5 shrink-0" aria-hidden />
            {m.language.label}
          </div>
          <LanguageSwitch className="w-full" />
          <p className="flex items-start gap-2 text-xs text-muted">
            <HardDrive className="mt-px size-3.5 shrink-0" aria-hidden />
            {m.sidebar.storedLocally}
          </p>
        </div>
      </aside>
    </>
  )
})
