import { memo } from 'react'
import { useI18n } from '../../i18n'
import { formatProgress, type MediaEntry } from '../../media'
import { Poster } from './Poster'
import { StatusBadge } from './StatusBadge'

interface MediaListItemProps {
  entry: MediaEntry
  onOpen: (entry: MediaEntry) => void
}

/** Compact row used in dashboard sections */
export const MediaListItem = memo(function MediaListItem({ entry, onOpen }: MediaListItemProps) {
  const { m } = useI18n()
  const progress = formatProgress(entry, m.common.episodeShort)
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(entry)}
        aria-label={m.common.editAria(entry.title)}
        className="group flex w-full translate-x-0 items-center gap-3 rounded-lg px-2 py-2 text-left transition-[background-color,translate] duration-200 ease-smooth hover:translate-x-0.5 hover:bg-white/[0.04] motion-reduce:hover:translate-x-0"
      >
        <Poster
          poster={entry.poster}
          type={entry.type}
          title={entry.title}
          className="h-14 w-10 shrink-0 rounded-md border border-line transition-[border-color] duration-200 ease-smooth group-hover:border-primary/40"
          iconClassName="size-3.5"
          imageClassName="scale-100 transition-[scale,filter] duration-300 ease-smooth group-hover:scale-[1.05] group-hover:brightness-105 motion-reduce:group-hover:scale-100"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink transition-colors duration-200 ease-smooth group-hover:text-primary">{entry.title}</p>
          <p className="mt-0.5 truncate text-xs text-muted">
            {m.types[entry.type]}
            {entry.year !== undefined && ` · ${entry.year}`}
            {progress && ` · ${progress}`}
          </p>
        </div>
        <StatusBadge status={entry.status} className="shrink-0" />
      </button>
    </li>
  )
})
