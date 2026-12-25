import { Heart, Star } from 'lucide-react'
import { memo } from 'react'
import { useI18n } from '../../i18n'
import { formatProgress, type MediaEntry } from '../../media'
import { Poster } from './Poster'
import { StatusBadge } from './StatusBadge'

interface MediaCardProps {
  entry: MediaEntry
  onOpen: (entry: MediaEntry) => void
}

export const MediaCard = memo(function MediaCard({ entry, onOpen }: MediaCardProps) {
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
      className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-card text-left transition-[translate,border-color,box-shadow] duration-300 ease-out hover:z-10 hover:-translate-y-1 hover:border-primary/60 hover:shadow-[0_14px_34px_-12px_rgba(157,155,245,0.5)] focus-visible:z-10 focus-visible:-translate-y-1 focus-visible:border-primary/60 focus-visible:shadow-[0_14px_34px_-12px_rgba(157,155,245,0.5)] motion-reduce:hover:translate-y-0 motion-reduce:focus-visible:translate-y-0"
    >
      <div className="relative">
        <Poster
          poster={entry.poster}
          type={entry.type}
          title={entry.title}
          className="aspect-[2/3] w-full border-b border-line"
          iconClassName="size-8"
          imageClassName="transition-[filter] duration-500 ease-out group-hover:brightness-105"
        />
        {entry.favorite && (
          <span
            className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-canvas/80 text-primary"
            title={m.common.favorite}
          >
            <Heart className="size-3.5 fill-current" aria-label={m.common.favorite} />
          </span>
        )}
        {percent !== undefined && (
          <div className="absolute inset-x-0 bottom-0 h-0.5 bg-canvas/60" aria-hidden>
            <div className="h-full bg-primary" style={{ width: `${percent}%` }} />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 min-h-[2.6rem] text-[15px] font-medium leading-snug tracking-[-0.01em] text-ink transition-colors group-hover:text-primary">
          {entry.title}
        </h3>
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted">
          <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted/75">
            {m.types[entry.type]}
          </span>
          {entry.year !== undefined && <span>· {entry.year}</span>}
          {progress && <span>· {progress}</span>}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <StatusBadge status={entry.status} />
          {entry.rating !== undefined && (
            <p className="flex items-center gap-1 text-xs font-medium text-ink">
              <Star className="size-3 fill-amber-300 text-amber-300" aria-hidden />
              {entry.rating}
              <span className="font-normal text-muted">/ 10</span>
            </p>
          )}
        </div>
      </div>
    </button>
  )
})
