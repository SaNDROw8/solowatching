import { Bookmark, CircleCheck, CirclePlay, Clock, Heart, Layers, Library, Plus } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { MediaListItem } from '../components/media/MediaListItem'
import { AppLink } from '../components/ui/AppLink'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { SectionCard } from '../components/ui/SectionCard'
import { StatCard } from '../components/ui/StatCard'
import { useI18n } from '../i18n'
import type { MediaEntry } from '../media'

interface DashboardProps {
  entries: MediaEntry[]
  onNavigate: (path: string) => void
  onAdd: () => void
  onOpen: (entry: MediaEntry) => void
}

const LIST_LIMIT = 5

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
      if (entry.status === 'watching') watchingList.push(entry)
      if (entry.favorite && favoriteList.length < LIST_LIMIT) favoriteList.push(entry)
    }

    return {
      stats: [
        { ...m.dashboard.stats.total, value: entries.length, icon: Layers, href: '/library' },
        { ...m.dashboard.stats.completed, value: completed, icon: CircleCheck, href: '/library#completed' },
        { ...m.dashboard.stats.watching, value: inProgress, icon: CirclePlay, href: '/library#watching' },
        { ...m.dashboard.stats.planned, value: planned, icon: Bookmark, href: '/library#planned' },
      ],
      watching: watchingList,
      recent: entries.slice(0, LIST_LIMIT),
      favorites: favoriteList,
    }
  }, [entries, m])

  const list = (items: MediaEntry[]): ReactNode => (
    <ul className="divide-y divide-line py-1">
      {items.map((entry) => (
        <MediaListItem key={entry.id} entry={entry} onOpen={onOpen} />
      ))}
    </ul>
  )

  const viewAll = (to: string) => (
    <AppLink to={to} onNavigate={onNavigate} className="text-xs font-medium text-muted transition-colors hover:text-ink">
      {m.common.viewAll}
    </AppLink>
  )

  return (
    <div className="space-y-5">
      <Card className="p-5 sm:p-6">
        <div className="max-w-xl">
          <h2 className="font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            {m.dashboard.heroTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{m.dashboard.heroText(entries.length === 0)}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button onClick={onAdd}>
              <Plus className="size-4" aria-hidden /> {m.common.addATitle}
            </Button>
            <Button variant="ghost" onClick={() => onNavigate('/library')}>
              <Library className="size-4" aria-hidden /> {m.common.openLibrary}
            </Button>
          </div>
        </div>
      </Card>

      <section aria-label={m.dashboard.overviewAria} className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} onNavigate={onNavigate} />
        ))}
      </section>

      <SectionCard
        title={m.dashboard.currentlyWatching}
        icon={CirclePlay}
        aside={viewAll('/library#watching')}
      >
        {watching.length > 0 ? (
          list(watching)
        ) : (
          <EmptyState
            icon={CirclePlay}
            title={m.dashboard.watchingEmptyTitle}
            description={m.dashboard.watchingEmptyDescription}
          />
        )}
      </SectionCard>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SectionCard title={m.dashboard.recentlyAdded} icon={Clock} aside={viewAll('/library')}>
          {recent.length > 0 ? (
            list(recent)
          ) : (
            <EmptyState
              compact
              icon={Clock}
              title={m.dashboard.libraryEmptyTitle}
              description={m.dashboard.libraryEmptyDescription}
            />
          )}
        </SectionCard>
        <SectionCard title={m.dashboard.favorites} icon={Heart} aside={viewAll('/favorites')}>
          {favorites.length > 0 ? (
            list(favorites)
          ) : (
            <EmptyState
              compact
              icon={Heart}
              title={m.dashboard.favoritesEmptyTitle}
              description={m.dashboard.favoritesEmptyDescription}
            />
          )}
        </SectionCard>
      </div>
    </div>
  )
}
