import { HardDrive, X } from 'lucide-react'
import { NAV_ITEMS, type PageId } from '../../navigation'
import { Logo } from './Logo'

interface SidebarProps {
  activeId: PageId
  open: boolean
  onClose: () => void
  onNavigate: (path: string) => void
}

const MAIN_IDS: PageId[] = ['dashboard', 'library', 'movies', 'series', 'anime', 'favorites']

export function Sidebar({ activeId, open, onClose, onNavigate }: SidebarProps) {
  const groups = [
    { label: 'Browse', items: NAV_ITEMS.filter((i) => MAIN_IDS.includes(i.id)) },
    { label: 'Insights', items: NAV_ITEMS.filter((i) => !MAIN_IDS.includes(i.id)) },
  ]

  return (
    <>
      {/* Mobile overlay */}
      <div
        onClick={onClose}
        aria-hidden
        className={`fixed inset-0 z-30 bg-black/60 backdrop-blur-sm transition-opacity lg:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-white/[0.05] bg-sidebar/95 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            className="grid size-8 place-items-center rounded-lg text-muted hover:bg-white/[0.06] hover:text-ink lg:hidden"
            aria-label="Close navigation"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4" aria-label="Main navigation">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted/70">{group.label}</p>
              <ul className="space-y-0.5">
                {group.items.map(({ id, label, path, icon: Icon }) => {
                  const active = id === activeId
                  return (
                    <li key={id}>
                      <a
                        href={path}
                        onClick={(e) => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
                          e.preventDefault()
                          onNavigate(path)
                          onClose()
                        }}
                        aria-current={active ? 'page' : undefined}
                        className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                          active ? 'bg-white/[0.06] text-ink' : 'text-muted hover:bg-white/[0.035] hover:text-ink'
                        }`}
                      >
                        {/* Windows 11–style active pill */}
                        <span
                          className={`absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-gradient-to-b from-primary to-secondary transition-opacity ${
                            active ? 'opacity-100' : 'opacity-0'
                          }`}
                          aria-hidden
                        />
                        <Icon
                          className={`size-[18px] transition-colors ${active ? 'text-primary' : 'text-muted group-hover:text-ink'}`}
                          strokeWidth={1.9}
                        />
                        {label}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="m-3 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-ink">
            <HardDrive className="size-3.5 text-secondary" />
            Private by design
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted">Your library will be stored locally in this browser.</p>
        </div>
      </aside>
    </>
  )
}
