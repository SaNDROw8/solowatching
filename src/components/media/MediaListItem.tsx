import { formatProgress, MEDIA_TYPES, type MediaEntry } from '../../media'
import { Poster } from './Poster'
import { StatusBadge } from './StatusBadge'

interface MediaListItemProps {
  entry: MediaEntry
  onOpen: (entry: MediaEntry) => void
}

/** Compact row used in dashboard sections */
export function MediaListItem({ entry, onOpen }: MediaListItemProps) {
  const progress = formatProgress(entry)
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(entry)}
        aria-label={`Edit ${entry.title}`}
        className="flex w-full items-center gap-3 px-5 py-3 text-left transition hover:bg-white/[0.03]"
      >
        <Poster poster={entry.poster} type={entry.type} title={entry.title} className="h-14 w-10 shrink-0 rounded-md" iconClassName="size-4" />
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
}
