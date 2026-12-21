import { Heart, Star } from 'lucide-react'
import { formatProgress, MEDIA_TYPES, type MediaEntry } from '../../media'
import { Poster } from './Poster'
import { StatusBadge } from './StatusBadge'

interface MediaCardProps {
  entry: MediaEntry
  onOpen: (entry: MediaEntry) => void
}

export function MediaCard({ entry, onOpen }: MediaCardProps) {
  const progress = formatProgress(entry)
  const percent =
    entry.totalEpisodes && entry.totalEpisodes > 0
      ? Math.min(100, Math.round(((entry.episodesWatched ?? 0) / entry.totalEpisodes) * 100))
      : undefined

  return (
    <button
      type="button"
      onClick={() => onOpen(entry)}
      aria-label={`Edit ${entry.title}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-card text-left shadow-[0_8px_24px_-12px_rgba(0,0,0,0.6)] transition duration-200 hover:-translate-y-0.5 hover:border-primary/30"
    >
      <div className="relative">
        <Poster poster={entry.poster} type={entry.type} title={entry.title} className="aspect-[2/3] w-full" iconClassName="size-10" />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-2">
          <StatusBadge status={entry.status} className="backdrop-blur-md" />
          {entry.favorite && (
            <span className="grid size-6 place-items-center rounded-full bg-black/50 text-secondary backdrop-blur-md" title="Favorite">
              <Heart className="size-3.5 fill-current" aria-label="Favorite" />
            </span>
          )}
        </div>
        {percent !== undefined && (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-black/40" aria-hidden>
            <div className="h-full bg-gradient-to-r from-primary to-secondary" style={{ width: `${percent}%` }} />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-ink group-hover:text-white">{entry.title}</h3>
        <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted">
          <span>{MEDIA_TYPES[entry.type].label}</span>
          {entry.year !== undefined && <span>· {entry.year}</span>}
          {progress && <span>· {progress}</span>}
        </p>
        {entry.rating !== undefined && (
          <p className="mt-auto flex items-center gap-1 pt-1 text-xs font-medium text-ink">
            <Star className="size-3.5 fill-amber-300 text-amber-300" aria-hidden />
            {entry.rating}
            <span className="text-muted">/ 10</span>
          </p>
        )}
      </div>
    </button>
  )
}
