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
      className="group relative flex h-full translate-y-0 scale-100 flex-col overflow-hidden rounded-xl border border-line bg-card text-left transition-[translate,scale,border-color,box-shadow] duration-300 ease-smooth hover:z-10 hover:-translate-y-1 hover:scale-[1.015] hover:border-primary/60 hover:shadow-[0_16px_36px_-14px_rgba(157,155,245,0.55)] focus-visible:z-10 focus-visible:-translate-y-1 focus-visible:scale-[1.015] focus-visible:border-primary/60 focus-visible:shadow-[0_16px_36px_-14px_rgba(157,155,245,0.55)] motion-reduce:hover:translate-y-0 motion-reduce:hover:scale-100 motion-reduce:focus-visible:translate-y-0 motion-reduce:focus-visible:scale-100"
    >
      <div className="relative">
        <Poster
          poster={entry.poster}
          type={entry.type}
          title={entry.title}
          className="aspect-[2/3] w-full border-b border-line"
          iconClassName="size-8"
          imageClassName="scale-100 transition-[scale,filter] duration-300 ease-smooth group-hover:scale-[1.045] group-hover:brightness-105 motion-reduce:group-hover:scale-100"
        />
        {entry.favorite && (
          <span
            className="absolute right-2 top-2 grid size-6 scale-100 place-items-center rounded-full bg-canvas/80 text-primary shadow-[0_2px_10px_rgba(0,0,0,0.35)] transition-[scale,background-color] duration-200 ease-smooth group-hover:scale-110 group-focus-visible:scale-110 motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100"
            title={m.common.favorite}
          >
            <Heart className="size-3.5 fill-current" aria-label={m.common.favorite} />
          </span>
        )}
        {entry.notes && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-canvas via-canvas/85 to-transparent px-3 pb-4 pt-10 opacity-0 transition-[opacity,translate] duration-300 ease-smooth group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 motion-reduce:translate-y-0">
            <p className="line-clamp-2 text-[11px] leading-snug text-ink/85">{entry.notes}</p>
          </div>
        )}
        {percent !== undefined && (
          <div className="absolute inset-x-0 bottom-0 h-0.5 bg-canvas/60" aria-hidden>
            <div className="h-full bg-primary" style={{ width: `${percent}%` }} />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 min-h-[2.6rem] text-[15px] font-medium leading-snug tracking-[-0.01em] text-ink transition-colors duration-200 ease-smooth group-hover:text-primary">
          {entry.title}
        </h3>
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted">
          <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted/75">
            {m.types[entry.type]}
          </span>
          {entry.year !== undefined && <span>· {entry.year}</span>}
          {progress && <span>· {progress}</span>}
        </p>
        <div className="reveal-on-hover mt-auto flex items-center justify-between gap-2 pt-2">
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
