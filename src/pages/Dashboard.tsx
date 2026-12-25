import { Bookmark, CircleCheck, CirclePlay, Clock, Heart, Layers, Plus } from 'lucide-react'
import { useMemo } from 'react'
import { MediaCard } from '../components/media/MediaCard'
import { MediaListItem } from '../components/media/MediaListItem'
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

const RECENT_LIMIT = 6
const WATCHING_LIMIT = 6
const FAVORITES_LIMIT = 6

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
      className="flex w-full items-center gap-3.5 rounded-xl bg-card p-3 text-left transition-colors hover:bg-white/[0.05] sm:gap-4 sm:p-4"
    >
      <Poster
        poster={entry.poster}
        type={entry.type}
        title={entry.title}
        className="h-20 w-14 shrink-0 rounded-lg border border-line"
        iconClassName="size-5"
      />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink">{entry.title}</p>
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

    const share = (value: number) => (entries.length > 0 ? Math.round((value / entries.length) * 100) : 0)

    return {
      stats: [
        {
          ...m.dashboard.stats.total,
          value: entries.length,
          percent: entries.length > 0 ? 100 : 0,
          icon: Layers,
          href: '/library',
        },
        { ...m.dashboard.stats.completed, value: completed, percent: share(completed), icon: CircleCheck, href: '/library#completed' },
        { ...m.dashboard.stats.watching, value: inProgress, percent: share(inProgress), icon: CirclePlay, href: '/library#watching' },
        { ...m.dashboard.stats.planned, value: planned, percent: share(planned), icon: Bookmark, href: '/library#planned' },
      ],
      watching: watchingList,
      recent: entries.slice(0, RECENT_LIMIT),
      favorites: favoriteList,
    }
  }, [entries, m])

  const sectionHeader = (title: string, to: string) => (
    <div className="flex items-baseline justify-between gap-3">
      <h2 className="font-display text-base font-semibold tracking-tight text-ink">{title}</h2>
      <AppLink to={to} onNavigate={onNavigate} className="text-xs font-medium text-muted transition-colors hover:text-ink">
        {m.common.viewAll}
      </AppLink>
    </div>
  )

  return (
    <div className="space-y-10">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-1.5">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {m.dashboard.welcomeTitle}
          </h2>
          <p className="text-sm leading-relaxed text-muted">{m.dashboard.welcomeText(entries.length === 0)}</p>
        </div>
        <Button onClick={onAdd} className="shrink-0 self-start sm:self-auto">
          <Plus className="size-4" aria-hidden /> {m.common.addTitle}
        </Button>
      </section>

      <section aria-label={m.dashboard.recentlyAdded} className="space-y-4">
        {sectionHeader(m.dashboard.recentlyAdded, '/library')}
        {recent.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-6">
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
        <section aria-label={m.dashboard.continueWatching} className="space-y-4">
          {sectionHeader(m.dashboard.continueWatching, '/library#watching')}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {watching.map((entry) => (
              <ContinueCard key={entry.id} entry={entry} onOpen={onOpen} />
            ))}
          </div>
        </section>
      )}

      <section aria-label={m.dashboard.favorites} className="space-y-4">
        {sectionHeader(m.dashboard.favorites, '/favorites')}
        {favorites.length > 0 ? (
          <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2 xl:grid-cols-3">
            {favorites.map((entry) => (
              <MediaListItem key={entry.id} entry={entry} onOpen={onOpen} />
            ))}
          </ul>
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
        <h2 className="font-display text-base font-semibold tracking-tight text-ink">{m.dashboard.statsTitle}</h2>
        <div className="mt-5 grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <StatCard key={stat.label} {...stat} onNavigate={onNavigate} />
          ))}
        </div>
      </section>
    </div>
  )
}
