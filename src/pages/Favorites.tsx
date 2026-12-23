import { Heart } from 'lucide-react'
import { useMemo } from 'react'
import { MediaCard } from '../components/media/MediaCard'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import type { MediaEntry } from '../media'

interface FavoritesProps {
  entries: MediaEntry[]
  onOpen: (entry: MediaEntry) => void
}

export function Favorites({ entries, onOpen }: FavoritesProps) {
  const favorites = useMemo(() => entries.filter((e) => e.favorite), [entries])

  if (favorites.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Heart}
          title="No favorites yet"
          description="Titles you mark as favorites — movies, series, or anime — will be collected here. Open a title and tick “Mark as favorite”."
        />
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
      {favorites.map((entry) => (
        <MediaCard key={entry.id} entry={entry} onOpen={onOpen} />
      ))}
    </div>
  )
}
