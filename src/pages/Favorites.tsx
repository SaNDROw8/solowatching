import { Heart } from 'lucide-react'
import { useMemo } from 'react'
import { MediaCard } from '../components/media/MediaCard'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { useI18n } from '../i18n'
import type { MediaEntry } from '../media'

interface FavoritesProps {
  entries: MediaEntry[]
  onOpen: (entry: MediaEntry) => void
}

export function Favorites({ entries, onOpen }: FavoritesProps) {
  const { m } = useI18n()
  const favorites = useMemo(() => entries.filter((e) => e.favorite), [entries])

  if (favorites.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Heart}
          title={m.favorites.emptyTitle}
          description={m.favorites.emptyDescription}
        />
      </Card>
    )
  }

  return (
    <div className="stagger-in grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
      {favorites.map((entry) => (
        <MediaCard key={entry.id} entry={entry} onOpen={onOpen} />
      ))}
    </div>
  )
}
