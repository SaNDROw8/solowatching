import { Bookmark, CircleCheck, CirclePlay, Clock, Heart, Layers, Library, Plus, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { MediaListItem } from '../components/media/MediaListItem'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { SectionCard } from '../components/ui/SectionCard'
import { StatCard } from '../components/ui/StatCard'
import type { MediaEntry } from '../media'

interface DashboardProps {
  entries: MediaEntry[]
  onNavigate: (path: string) => void
  onAdd: () => void
  onOpen: (entry: MediaEntry) => void
}

const LIST_LIMIT = 5

export function Dashboard({ entries, onNavigate, onAdd, onOpen }: DashboardProps) {
  const count = (status: MediaEntry['status']) => entries.filter((e) => e.status === status).length
  const stats = [
    { label: 'Total titles', value: entries.length, hint: 'Across movies, series & anime', icon: Layers },
    { label: 'Completed', value: count('completed'), hint: 'Finished from start to end', icon: CircleCheck },
    { label: 'Watching', value: count('watching'), hint: 'Currently in progress', icon: CirclePlay },
    { label: 'Planned', value: count('planned'), hint: 'Saved for later', icon: Bookmark },
  ]

  // entries are already sorted newest first
  const watching = entries.filter((e) => e.status === 'watching')
  const recent = entries.slice(0, LIST_LIMIT)
  const favorites = entries.filter((e) => e.favorite).slice(0, LIST_LIMIT)

  const list = (items: MediaEntry[]): ReactNode => (
    <ul className="divide-y divide-white/[0.04] py-1">
      {items.map((entry) => (
        <MediaListItem key={entry.id} entry={entry} onOpen={onOpen} />
      ))}
    </ul>
  )

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-primary/15 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-32 right-32 size-64 rounded-full bg-secondary/10 blur-3xl" aria-hidden />
        <div className="relative max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
            <Sparkles className="size-3.5" /> Welcome to SoloWatching
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Your watchlist starts here.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted sm:text-[15px]">
            Keep track of the movies, TV series, and anime you watch — what you've finished, what you're in the middle
            of, and what's next. You add each title yourself, and your library stays in this browser.{' '}
            {entries.length === 0 ? 'Your library is empty for now.' : null}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={onAdd}>
              <Plus className="size-4" /> Add a title
            </Button>
            <Button variant="ghost" onClick={() => onNavigate('/library')}>
              <Library className="size-4" /> Open My Library
            </Button>
          </div>
        </div>
      </Card>

      <section aria-label="Library overview" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      <SectionCard title="Currently watching" icon={CirclePlay}>
        {watching.length > 0 ? (
          list(watching)
        ) : (
          <EmptyState
            icon={CirclePlay}
            title="Nothing in progress"
            description="Titles you mark as Watching will appear here, with the episode you've reached."
          />
        )}
      </SectionCard>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SectionCard title="Recently added" icon={Clock}>
          {recent.length > 0 ? (
            list(recent)
          ) : (
            <EmptyState
              compact
              icon={Clock}
              title="Your library is empty"
              description="The latest titles you add to your library will show up here."
            />
          )}
        </SectionCard>
        <SectionCard title="Favorites" icon={Heart}>
          {favorites.length > 0 ? (
            list(favorites)
          ) : (
            <EmptyState
              compact
              icon={Heart}
              title="No favorites yet"
              description="Mark a title as a favorite to keep it close at hand."
            />
          )}
        </SectionCard>
      </div>
    </div>
  )
}
