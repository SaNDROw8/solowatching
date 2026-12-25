import { Bookmark, ChevronRight, CircleCheck, CirclePlay, Clock, Heart, Layers, Plus } from 'lucide-react'
import { useMemo } from 'react'
import { MediaCard } from '../components/media/MediaCard'
import { Poster } from '../components/media/Poster'
import { AppLink } from '../components/ui/AppLink'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { StatCard } from '../components/ui/StatCard'
import { useI18n } from '../i18n'
import { formatProgress, type MediaEntry } from '../media'

interface DashboardProps {
  entries: MediaEntry[]
  onNavigate: (path: string) => void
  onAdd: () => void
  onOpen: (entry: MediaEntry) => void
}

const RECENT_LIMIT = 5
const WATCHING_LIMIT = 6
const FAVORITES_LIMIT = 5
// Poster cards keep a consistent 2:3 shape; 2 → 3 → 4 → 5 columns fill one row on wide screens
const POSTER_GRID = 'stagger-in grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5 xl:grid-cols-5'

/** Compact progress card for the Continue watching section */
function ContinueCard({ entry, onOpen }: { entry: MediaEntry; onOpen: (entry: MediaEntry) => void }) {
  const { m } = useI18n()
  const progress = formatProgress(entry, m.common.episodeShort)
  const percent =
    entry.totalEpisodes && entry.totalEpisodes > 0
      ? Math.min(100, Math.round(((entry.episodesWatched ?? 0) / entry.totalEpisodes) * 100))
      : undefined

  return (
    <button
      type="button"
      onClick={() => onOpen(entry)}
      aria-label={m.common.editAria(entry.title)}
      className="group relative flex w-full translate-y-0 scale-100 items-center gap-3.5 rounded-xl border border-transparent bg-card p-3 text-left transition-[translate,scale,border-color,box-shadow,background-color] duration-300 ease-smooth hover:z-10 hover:-translate-y-0.5 hover:scale-[1.01] hover:border-primary/45 hover:bg-primary/[0.06] hover:shadow-[0_12px_28px_-14px_rgba(157,155,245,0.5)] focus-visible:z-10 focus-visible:-translate-y-0.5 focus-visible:scale-[1.01] focus-visible:border-primary/45 focus-visible:shadow-[0_12px_28px_-14px_rgba(157,155,245,0.5)] motion-reduce:hover:translate-y-0 motion-reduce:hover:scale-100 motion-reduce:focus-visible:translate-y-0 motion-reduce:focus-visible:scale-100 sm:gap-4 sm:p-4"
    >
      <Poster
        poster={entry.poster}
        type={entry.type}
        title={entry.title}
        className="h-20 w-14 shrink-0 rounded-lg border border-line transition-[border-color] duration-200 ease-smooth group-hover:border-primary/40"
        iconClassName="size-5"
        imageClassName="scale-100 transition-[scale,filter] duration-300 ease-smooth group-hover:scale-[1.05] group-hover:brightness-105 motion-reduce:group-hover:scale-100"
      />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink transition-colors duration-200 ease-smooth group-hover:text-primary">
            {entry.title}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted">
            {m.types[entry.type]}
            {entry.year !== undefined && ` · ${entry.year}`}
          </p>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs text-muted">
            <span>{progress ?? m.statuses[entry.status]}</span>
            {percent !== undefined && <span className="tabular-nums">{percent}%</span>}
          </div>
          {percent !== undefined && (
            <div className="h-1 overflow-hidden rounded-full bg-line" aria-hidden>
              <div className="h-full rounded-full bg-primary/80" style={{ width: `${percent}%` }} />
            </div>
          )}
        </div>
      </div>
    </button>
  )
}

export function Dashboard({ entries, onNavigate, onAdd, onOpen }: DashboardProps) {
  const { m } = useI18n()

  // Single pass over the (newest-first) entries instead of several filters
  const { stats, watching, recent, favorites } = useMemo(() => {
    let completed = 0
    let inProgress = 0
    let planned = 0
    const watchingList: MediaEntry[] = []
    const favoriteList: MediaEntry[] = []

    for (const entry of entries) {
      if (entry.status === 'completed') completed += 1
      else if (entry.status === 'watching') inProgress += 1
      else if (entry.status === 'planned') planned += 1
      if (entry.status === 'watching' && watchingList.length < WATCHING_LIMIT) watchingList.push(entry)
      if (entry.favorite && favoriteList.length < FAVORITES_LIMIT) favoriteList.push(entry)
    }

    return {
      stats: [
        { ...m.dashboard.stats.total, value: entries.length, icon: Layers, href: '/library' },
        { ...m.dashboard.stats.completed, value: completed, icon: CircleCheck, href: '/library#completed' },
        { ...m.dashboard.stats.watching, value: inProgress, icon: CirclePlay, href: '/library#watching' },
        { ...m.dashboard.stats.planned, value: planned, icon: Bookmark, href: '/library#planned' },
      ],
      watching: watchingList,
      recent: entries.slice(0, RECENT_LIMIT),
      favorites: favoriteList,
    }
  }, [entries, m])

  const sectionHeading = (title: string) => (
    <h2 className="flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-ink">
      <span className="h-4 w-1 rounded-full bg-primary/70" aria-hidden />
      {title}
    </h2>
  )

  const sectionHeader = (title: string, to: string) => (
    <div className="flex items-center justify-between gap-3">
      {sectionHeading(title)}
      <AppLink
        to={to}
        onNavigate={onNavigate}
        className="group inline-flex items-center gap-0.5 rounded-lg px-2 py-1 text-xs font-medium text-muted transition-[color,background-color,scale] duration-200 ease-smooth hover:bg-primary/10 hover:text-primary active:scale-[0.97] motion-reduce:active:scale-100"
      >
        {m.common.viewAll}
        <ChevronRight
          className="size-3.5 transition-[translate] duration-200 ease-smooth group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
          aria-hidden
        />
      </AppLink>
    </div>
  )

  return (
    <div className="space-y-10">
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl space-y-2">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {m.dashboard.welcomeTitle}
          </h2>
          <p className="text-sm leading-relaxed text-muted sm:text-base">{m.dashboard.welcomeText(entries.length === 0)}</p>
        </div>
        <Button onClick={onAdd} className="shrink-0 self-start sm:self-auto">
          <Plus className="size-4" aria-hidden /> {m.common.addTitle}
        </Button>
      </section>

      <section aria-label={m.dashboard.recentlyAdded} className="space-y-5">
        {sectionHeader(m.dashboard.recentlyAdded, '/library')}
        {recent.length > 0 ? (
          <div className={POSTER_GRID}>
            {recent.map((entry) => (
              <MediaCard key={entry.id} entry={entry} onOpen={onOpen} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Clock}
            title={m.dashboard.libraryEmptyTitle}
            description={m.dashboard.libraryEmptyDescription}
          />
        )}
      </section>

      {watching.length > 0 && (
        <section aria-label={m.dashboard.continueWatching} className="space-y-5">
          {sectionHeader(m.dashboard.continueWatching, '/library#watching')}
          <div className="stagger-in grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
            {watching.map((entry) => (
              <ContinueCard key={entry.id} entry={entry} onOpen={onOpen} />
            ))}
          </div>
        </section>
      )}

      <section aria-label={m.dashboard.favorites} className="space-y-5">
        {sectionHeader(m.dashboard.favorites, '/favorites')}
        {favorites.length > 0 ? (
          <div className={POSTER_GRID}>
            {favorites.map((entry) => (
              <MediaCard key={entry.id} entry={entry} onOpen={onOpen} />
            ))}
          </div>
        ) : (
          <EmptyState
            compact
            icon={Heart}
            title={m.dashboard.favoritesEmptyTitle}
            description={m.dashboard.favoritesEmptyDescription}
          />
        )}
      </section>

      <section aria-label={m.dashboard.overviewAria} className="border-t border-line pt-7">
        {sectionHeading(m.dashboard.statsTitle)}
        <div className="stagger-in -mx-3 mt-4 grid grid-cols-2 gap-1 md:grid-cols-4 md:gap-2">
          {stats.map((stat) => (
            <StatCard key={stat.label} {...stat} onNavigate={onNavigate} />
          ))}
        </div>
      </section>
    </div>
  )
}
