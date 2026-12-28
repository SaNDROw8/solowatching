import { Heart, Star, StickyNote } from 'lucide-react'
import { memo } from 'react'
import { useI18n } from '../../i18n'
import { formatProgress, type MediaEntry } from '../../media'
import { Poster } from './Poster'
import { StatusBadge } from './StatusBadge'

interface LibraryListRowProps {
  entry: MediaEntry
  onOpen: (entry: MediaEntry) => void
}

const LibraryListRow = memo(function LibraryListRow({ entry, onOpen }: LibraryListRowProps) {
  const { m } = useI18n()
  const progress = formatProgress(entry, m.common.episodeShort)

  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(entry)}
        aria-label={m.common.editAria(entry.title)}
        className="group flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors duration-200 ease-smooth hover:bg-white/[0.035] focus-visible:relative focus-visible:z-10 focus-visible:bg-white/[0.04] sm:px-4 md:py-2"
      >
        <Poster
          poster={entry.poster}
          type={entry.type}
          title={entry.title}
          className="h-12 w-8 shrink-0 rounded-md border border-line transition-[border-color] duration-200 ease-smooth group-hover:border-primary/45"
          iconClassName="size-3.5"
          imageClassName="scale-100 transition-[scale,filter] duration-200 ease-smooth group-hover:scale-[1.05] group-hover:brightness-105 motion-reduce:group-hover:scale-100"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p
              title={entry.title}
              className="truncate text-sm font-medium leading-5 text-ink transition-colors duration-200 ease-smooth group-hover:text-primary"
            >
              {entry.title}
            </p>
            {entry.favorite && (
              <Heart className="size-3 shrink-0 fill-primary text-primary" aria-label={m.common.favorite} />
            )}
            {entry.notes && (
              <StickyNote
                className="size-3 shrink-0 text-muted/70"
                aria-label={m.form.fields.notes}
              />
            )}
          </div>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs leading-4 text-muted">
            <span>{m.types[entry.type]}</span>
            {entry.year !== undefined && <span>· {entry.year}</span>}
            {progress && <span className="md:hidden">· {progress}</span>}
            {entry.rating !== undefined && (
              <span className="inline-flex items-center gap-0.5 md:hidden">
                · <Star className="size-2.5 fill-amber-300 text-amber-300" aria-hidden /> {entry.rating}
              </span>
            )}
          </p>
        </div>
        <span className="hidden w-28 shrink-0 truncate text-xs tabular-nums text-muted md:block">
          {progress ?? '—'}
        </span>
        <span className="hidden w-28 shrink-0 md:flex">
          <StatusBadge status={entry.status} />
        </span>
        <span className="hidden w-16 shrink-0 items-center justify-end gap-1 text-xs font-medium text-ink md:flex">
          {entry.rating !== undefined ? (
            <>
              <Star className="size-3 fill-amber-300 text-amber-300" aria-hidden />
              {entry.rating}
            </>
          ) : (
            <span className="font-normal text-muted">—</span>
          )}
        </span>
        <StatusBadge status={entry.status} className="shrink-0 md:hidden" />
      </button>
    </li>
  )
})

interface LibraryListViewProps {
  entries: MediaEntry[]
  onOpen: (entry: MediaEntry) => void
}

/** Dense list layout for libraries with many titles. */
export function LibraryListView({ entries, onOpen }: LibraryListViewProps) {
  const { m } = useI18n()

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-card">
      <div
        className="hidden items-center gap-3 border-b border-line bg-sidebar/50 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.08em] text-muted/80 md:flex"
        aria-hidden
      >
        <span className="w-8 shrink-0" />
        <span className="min-w-0 flex-1">{m.library.columns.title}</span>
        <span className="w-28 shrink-0">{m.library.columns.progress}</span>
        <span className="w-28 shrink-0">{m.library.columns.status}</span>
        <span className="w-16 shrink-0 text-right">{m.library.columns.rating}</span>
      </div>
      <ul className="stagger-in divide-y divide-line">
        {entries.map((entry) => (
          <LibraryListRow key={entry.id} entry={entry} onOpen={onOpen} />
        ))}
      </ul>
    </div>
  )
}
