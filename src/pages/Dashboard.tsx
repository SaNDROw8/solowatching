import { Bookmark, CircleCheck, CirclePlay, Clock, Heart, Layers, Library, Sparkles } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { SectionCard } from '../components/ui/SectionCard'
import { StatCard } from '../components/ui/StatCard'

interface DashboardProps {
  onNavigate: (path: string) => void
}

// The library is empty until local storage is added, so every count is genuinely zero.
const STATS = [
  { label: 'Total titles', value: 0, hint: 'Across movies, series & anime', icon: Layers },
  { label: 'Completed', value: 0, hint: 'Finished from start to end', icon: CircleCheck },
  { label: 'Watching', value: 0, hint: 'Currently in progress', icon: CirclePlay },
  { label: 'Planned', value: 0, hint: 'Saved for later', icon: Bookmark },
]

export function Dashboard({ onNavigate }: DashboardProps) {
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
            Track the movies, TV series, and anime you love — what you've finished, what you're in the middle of, and
            what's next. Your library is empty for now.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={() => onNavigate('/library')}>
              <Library className="size-4" /> Open My Library
            </Button>
            <Button variant="ghost" onClick={() => onNavigate('/anime')}>
              Browse Anime
            </Button>
          </div>
        </div>
      </Card>

      <section aria-label="Library overview" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      <SectionCard title="Continue watching" icon={CirclePlay}>
        <EmptyState
          icon={CirclePlay}
          title="Nothing in progress"
          description="Titles you're currently watching will appear here so you can pick up right where you left off."
        />
      </SectionCard>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SectionCard title="Recently added" icon={Clock}>
          <EmptyState
            compact
            icon={Clock}
            title="Your library is empty"
            description="The latest titles you add to your library will show up here."
          />
        </SectionCard>
        <SectionCard title="Favorites" icon={Heart}>
          <EmptyState
            compact
            icon={Heart}
            title="No favorites yet"
            description="Mark a title as a favorite to keep it close at hand."
          />
        </SectionCard>
      </div>
    </div>
  )
}
