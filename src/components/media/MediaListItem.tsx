import { memo } from 'react'
import { formatProgress, MEDIA_TYPES, type MediaEntry } from '../../media'
import { Poster } from './Poster'
import { StatusBadge } from './StatusBadge'

interface MediaListItemProps {
  entry: MediaEntry
  onOpen: (entry: MediaEntry) => void
}

/** Compact row used in dashboard sections */
export const MediaListItem = memo(function MediaListItem({ entry, onOpen }: MediaListItemProps) {
  const progress = formatProgress(entry)
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(entry)}
        aria-label={`Edit ${entry.title}`}
        className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-white/[0.03] sm:px-5"
      >
        <Poster
          poster={entry.poster}
          type={entry.type}
          title={entry.title}
          className="h-12 w-8 shrink-0 rounded border border-line"
          iconClassName="size-3.5"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink">{entry.title}</p>
          <p className="mt-0.5 truncate text-xs text-muted">
            {MEDIA_TYPES[entry.type].label}
            {entry.year !== undefined && ` · ${entry.year}`}
            {progress && ` · ${progress}`}
          </p>
        </div>
        <StatusBadge status={entry.status} className="shrink-0" />
      </button>
    </li>
  )
})
